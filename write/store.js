// 이 브라우저에만 남는 것: 암호로 잠근 키(localStorage)와 임시 글, 그림(IndexedDB)
const KEY = 'blog-write-key', ROUNDS = 600000;
const enc = new TextEncoder(), b64 = a => btoa(String.fromCharCode(...new Uint8Array(a))), raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function derive(password, salt, iterations) {
  const k = await crypto.subtle.importKey('raw', enc.encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export const vault = {
  has: () => { try { return !!localStorage.getItem(KEY); } catch { return false; } },
  async lock(password, token) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await derive(password, salt, ROUNDS), enc.encode(token));
    localStorage.setItem(KEY, JSON.stringify({ v: 1, rounds: ROUNDS, salt: b64(salt), iv: b64(iv), data: b64(data) }));
  },
  async open(password) {
    const s = JSON.parse(localStorage.getItem(KEY)), k = await derive(password, raw(s.salt), s.rounds);
    try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw(s.iv) }, k, raw(s.data))); } catch { return null; }
  },
  forget: () => localStorage.removeItem(KEY),
};

let db;
const open = () => db ||= new Promise((ok, no) => {
  const r = indexedDB.open('blog-write', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('drafts', { keyPath: 'id' }); r.result.createObjectStore('images', { keyPath: 'path' }); r.result.createObjectStore('cache'); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const run = async (store, mode, fn) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); }); };

export const drafts = {
  all: async () => (await run('drafts', 'readonly', s => s.getAll())).sort((a, b) => b.updated - a.updated),
  get: id => run('drafts', 'readonly', s => s.get(id)),
  save: d => run('drafts', 'readwrite', s => s.put(d)),
  async remove(id) { await run('drafts', 'readwrite', s => s.delete(id)); for (const i of await images.of(id)) await run('images', 'readwrite', s => s.delete(i.path)); },
};
export const images = {
  of: async id => (await run('images', 'readonly', s => s.getAll())).filter(i => i.draft === id),
  save: i => run('images', 'readwrite', s => s.put(i)),
};
export const cache = { get: k => run('cache', 'readonly', s => s.get(k)), set: (k, v) => run('cache', 'readwrite', s => s.put(v, k)) };
