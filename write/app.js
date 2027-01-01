import { GitHub, OWNER, REPO } from './github.js';
import { vault, drafts, images, cache } from './store.js';
import { parse, write, seoul, slugify, coversText, setCover, assets, dropImages } from './post.js';
import { tidy } from './md.js';
import { Preview } from './preview.js';
import { Editor } from './editor.js';

const BASE = new URL('..', import.meta.url).pathname, app = document.getElementById('app');
const KEY_PAGE = `https://github.com/settings/personal-access-tokens/new?name=blog-write&description=${encodeURIComponent('블로그 글쓰기 페이지')}&target_name=${OWNER}&expires_in=180&contents=write`;
/* 다른 사이트가 이 페이지를 틀에 넣어 속이지 못하게 */
if (window.top !== window.self) { app.textContent = ''; throw new Error('framed'); }

let gh = null, head = null, posts = [], covers = {}, offline = false, leave = null;

/* ---- 작은 도구 ---- */
function h(tag, props = {}, ...kids) {
  const [name, ...cls] = tag.split('.'), e = document.createElement(name || 'div'); if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(props)) { if (v == null || (v === false && k !== 'spellcheck')) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && !['list', 'form'].includes(k)) e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...kids.flat().filter(x => x != null && x !== false)); return e;
}
const link = (href, text, cls = '') => h('a' + cls, { href, target: '_blank', rel: 'noopener noreferrer' }, text);
const show = (...kids) => { leave?.(); leave = null; app.replaceChildren(...kids); scrollTo(0, 0); };
function toast(text, kind = '') { document.querySelector('.toast')?.remove(); const t = h('div.toast' + (kind && '.' + kind), { role: 'status' }, text); document.body.append(t); setTimeout(() => t.remove(), kind === 'bad' ? 8000 : 3200); }
function ask(title, text, yes, { danger, no = '취소' } = {}) {
  return new Promise(ok => {
    const d = h('dialog.ask', { onclose: () => { d.remove(); ok(d.returnValue === 'yes'); } }, h('h2', {}, title), h('p', {}, text),
      h('div.row.end', {}, h('button', { onclick: () => d.close('no') }, no), h('button.main' + (danger ? '.danger' : ''), { onclick: () => d.close('yes') }, yes)));
    document.body.append(d); d.showModal();
  });
}
const busy = async (b, text, fn) => { const old = b.textContent; b.disabled = true; b.textContent = text; try { return await fn(); } finally { b.disabled = false; b.textContent = old; } };
const when = t => { const s = (Date.now() - t) / 1000; return s < 60 ? '방금' : s < 3600 ? `${Math.floor(s / 60)}분 전` : s < 86400 ? `${Math.floor(s / 3600)}시간 전` : seoul(t).day.replaceAll('-', '.'); };
const url = slug => `${BASE}posts/${encodeURIComponent(slug)}/`;

/* ---- 로그인 ---- */
function login(mode = vault.has() ? 'open' : 'setup', message = '') {
  const err = h('p.err', { role: 'alert' }, message);
  const user = h('input.hide', { type: 'text', name: 'username', autocomplete: 'username', value: OWNER, tabIndex: -1, 'aria-hidden': 'true' });
  const pw = h('input', { type: 'password', id: 'pw', name: 'password', autocomplete: mode === 'open' ? 'current-password' : 'new-password', minLength: mode === 'open' ? 1 : 8, required: true });
  const go = h('button.main.wide', { type: 'submit' }, mode === 'open' ? '로그인' : '연결하고 로그인');
  const fail = (t, el) => { err.textContent = t; el?.focus(); };
  const enter = async (key, deep) => {
    const g = new GitHub(key, cache); let off = false;
    try { await g.check(deep); } catch (e) { if (e.kind === 'offline' && !deep) off = true; else throw e; }
    gh = g; offline = off;
  };
  let form;
  if (mode === 'open') {
    form = h('form.card', { onsubmit: e => { e.preventDefault(); busy(go, '확인하는 중', async () => {
      const key = await vault.open(pw.value);
      if (!key) return fail('비밀번호가 달라요.', pw);
      try { await enter(key); await home(); } catch (x) { if (x.kind === 'key') login('setup', 'GitHub 키가 만료됐거나 지워졌어요. 새 키를 연결해 주세요. 임시 글은 그대로 있어요.'); else fail(x.message); }
    }); } },
    h('h1', {}, '글쓰기'), h('p.sub', {}, '블로그 주인만 들어올 수 있어요.'), user, h('label', { htmlFor: 'pw' }, '비밀번호'), pw, err, go,
    h('button.text', { type: 'button', onclick: () => login('setup') }, '비밀번호를 잊었거나 키를 바꿀래요'));
  } else {
    const key = h('input', { type: 'password', id: 'key', autocomplete: 'off', placeholder: 'github_pat_...', required: true, spellcheck: false });
    const pw2 = h('input', { type: 'password', id: 'pw2', autocomplete: 'new-password', required: true });
    form = h('form.card', { onsubmit: e => { e.preventDefault(); const k = key.value.trim();
      const how = form.querySelector('.how');
      if (/^gh[a-z]_/.test(k)) { how.open = true; return fail(`지금 넣은 키는 ${k.slice(0, 4)}로 시작하는 예전 방식(classic) 키예요. 모든 저장소를 건드릴 수 있어서 여기서는 받지 않아요. github_pat_로 시작하는 새 방식(fine-grained) 키가 필요해요. 위의 "키 만드는 방법"대로 만들어 주세요.`, key); }
      if (!/^github_pat_\w{20,}$/.test(k)) { how.open = true; return fail('github_pat_로 시작하는 키를 처음부터 끝까지 붙여 넣어 주세요. 키가 없다면 위의 "키 만드는 방법"대로 만들면 돼요.', key); }
      if (pw.value.length < 8) return fail('비밀번호는 8자 이상으로 정해 주세요.', pw);
      if (pw.value !== pw2.value) return fail('비밀번호 두 칸이 서로 달라요.', pw2);
      busy(go, 'GitHub에서 확인하는 중', async () => { try { await enter(k, true); await vault.lock(pw.value, k); key.value = ''; await home(); } catch (x) { fail(x.message, key); } });
    } },
    h('h1', {}, '글쓰기'), h('p.sub', {}, '블로그 주인만 들어올 수 있어요. 이 기기에서 처음 한 번만 연결하면, 다음부터는 비밀번호만 입력해요.'),
    user, h('label', { htmlFor: 'key' }, 'GitHub 키'), key,
    h('details.how', { open: false }, h('summary', {}, '키 만드는 방법'), h('ol', {},
      h('li', {}, link(KEY_PAGE, 'GitHub에서 키 만들기'), '를 열어요. 필요한 값은 미리 채워져 있어요.'),
      h('li', {}, h('b', {}, 'Repository access'), '에서 ', h('b', {}, 'Only select repositories'), '를 누르고 ', h('b', {}, REPO), '만 골라요.'),
      h('li', {}, h('b', {}, 'Generate token'), '을 누르고, 나온 키를 복사해 위 칸에 붙여 넣어요.'))),
    h('label', { htmlFor: 'pw' }, '이 기기에서 쓸 비밀번호 (8자 이상)'), pw, h('label', { htmlFor: 'pw2' }, '비밀번호 한 번 더'), pw2, err, go,
    vault.has() && h('button.text', { type: 'button', onclick: () => login('open') }, '돌아가기'));
  }
  show(h('main.login', {}, form)); (mode === 'open' ? pw : form.querySelector('#key')).focus();
}

/* ---- 목록 ---- */
async function load() {
  head = await gh.head();
  const names = [...head.files].filter(([p]) => /^_posts\/.+\.md$/.test(p));
  const [c, ...texts] = await Promise.all([gh.text(head.files.get('_data/covers.json')), ...names.map(([, s]) => gh.text(s))]);
  covers = JSON.parse(c);
  posts = names.map(([p, sha], i) => { const x = parse(p, texts[i]); return x && { ...x, sha }; }).filter(Boolean).sort((a, b) => b.date.localeCompare(a.date));
}

async function home() {
  const list = h('div.list'), mine = h('div.list'), find = h('input.find', { type: 'search', placeholder: '제목, 카테고리, 태그로 찾기', 'aria-label': '올린 글 찾기' });
  const bar = h('header.bar', {}, h('strong', {}, '글쓰기'), h('span.grow'), h('details.menu', {}, h('summary', { 'aria-label': '메뉴' }, '⋯'), h('div.drop-menu', {},
    h('button', { onclick: pull }, '임시 글 불러오기'),
    h('button', { onclick: () => location.reload() }, '로그아웃'),
    h('button.red', { onclick: async () => { if (await ask('이 기기에서 연결을 끊을까요?', '저장해 둔 GitHub 키를 지워요. 임시 글은 그대로 있고, 다시 쓰려면 키를 새로 연결해야 해요.', '연결 끊기', { danger: true })) { vault.forget(); location.reload(); } } }, '이 기기 연결 끊기'))),
  link(BASE, '블로그 보기', '.button'));
  show(bar, h('main.home', {}, h('button.main.big', { onclick: () => edit(blank()) }, '새 글 쓰기'), h('section.mine', {}, mine), h('section', {}, h('div.row', {}, h('h2', {}, '올린 글'), find), list)));
  const all = await drafts.all();
  if (all.length) mine.append(h('h2', {}, '쓰던 글'), h('p.sub', {}, '이 브라우저에만 저장돼 있어요.'), ...all.map(d => h('div.item', {},
    h('button.open', { onclick: () => edit(d) }, h('b', {}, d.title || '제목 없음'), h('small', {}, (d.old ? '올린 글 고치는 중 · ' : '') + when(d.updated))),
    h('button.small', { onclick: () => push(d) }, '파일로 저장'),
    h('button.small.red', { onclick: async () => { if (await ask('쓰던 글을 지울까요?', `"${d.title || '제목 없음'}"${d.old ? '에서 고치던 내용만 지워요. 올린 글은 그대로예요.' : '을(를) 지우면 되돌릴 수 없어요.'}`, '지우기', { danger: true })) { await drafts.remove(d.id); home(); } } }, '지우기'))));
  const draw = () => {
    const q = find.value.trim().toLowerCase(), hit = posts.filter(p => [p.title, ...p.categories, ...p.tags].join(' ').toLowerCase().includes(q));
    list.replaceChildren(...hit.map(p => h('div.item', {},
      h('button.open', { onclick: () => edit(all.find(d => d.old?.path === p.path) || from(p)) }, h('b', {}, p.title), h('small', {}, `${p.categories[0] || ''} · ${p.date.slice(0, 10).replaceAll('-', '.')}`)),
      link(url(p.slug), '보기', '.small'), h('button.small.red', { onclick: () => erase(p) }, '삭제'))), ...(hit.length ? [] : [h('p.sub', {}, '찾는 글이 없어요.')]));
  };
  find.addEventListener('input', draw);
  if (posts.length) draw(); else list.append(h('p.sub', {}, '불러오는 중이에요.'));
  try { await load(); offline = false; draw(); } catch (e) { if (!posts.length) list.replaceChildren(h('p.sub', {}, e.kind === 'offline' ? '인터넷에 연결되면 올린 글이 보여요. 새 글은 지금도 쓸 수 있어요.' : e.message)); else toast(e.message, 'bad'); }
}

/** 이 글이 쓰던 그림과 파일 가운데, 바꾼 뒤에는 블로그 어디에서도 쓰지 않는 것. before: 바꾸기 전 글들, next: 바뀔 파일 (지우면 null) */
async function unused(hd, before, next) {
  const mine = new Set(before.flatMap(t => [...assets(t)])), dirs = [...new Set([...mine].map(p => p.slice(0, p.lastIndexOf('/') + 1)))].filter(x => x.split('/').length > (x.startsWith('assets/files/') ? 3 : 4));
  const has = (t, p) => t.includes(p) || t.includes(encodeURI(p)) || assets(t).has(p);
  const news = [...next.values()].filter(Boolean); let left = [...hd.files.keys()].filter(f => (mine.has(f) || dirs.some(x => f.startsWith(x))) && !news.some(t => has(t, f)));
  if (!left.length) return [];
  const texts = [...hd.files].filter(([p]) => !next.has(p) && /\.(md|html|json|ya?ml|css|scss|rb|js)$/.test(p) && !/^(tools|write|\.github)\//.test(p));
  for (let i = 0; i < texts.length && left.length; i += 8) for (const t of await Promise.all(texts.slice(i, i + 8).map(x => gh.text(x[1])))) left = left.filter(p => !has(t, p));
  return left;
}
/** 불러온 글만으로 어림한, 이 글에만 쓰인 그림과 파일 (안내 문구용) */
const only = (p, list) => [...list].filter(a => !posts.some(x => x.path !== p.path && assets(x.body).has(a)) && !Object.entries(covers).some(([k, c]) => k !== p.slug && c.image === '/' + a));

/* 글 삭제: 번역, 표지, 이 글에만 쓰인 그림까지 함께 */
async function erase(p) {
  const n = only(p, assets(p.body + ' ' + (covers[p.slug]?.image || ''))).length;
  if (!await ask('올린 글을 삭제할까요?', `"${p.title}" 글이 네 언어의 블로그에서 모두 사라져요.` + (n ? ` 이 글에만 쓰인 그림과 파일 ${n}개도 함께 지워요.` : '') + ' GitHub 저장소의 예전 기록에는 남아요.', '삭제', { danger: true })) return;
  toast('삭제하는 중이에요.');
  try {
    await gh.commit(`글 삭제: ${p.title}`, async hd => {
      const c = JSON.parse(await gh.text(hd.files.get('_data/covers.json'))), docs = [p.path, ...['en', 'ja', 'zh'].map(l => `_${l}/${p.name}.md`)].filter(f => hd.files.has(f));
      const gone = [...docs, ...['en', 'ja', 'zh', 'src'].map(l => `tools/i18n/${l}/${p.name}.txt`).filter(f => hd.files.has(f))], out = gone.map(path => ({ path, sha: null }));
      const before = await Promise.all(docs.map(f => gh.text(hd.files.get(f)))), next = new Map(docs.map(f => [f, null]));
      if (c[p.slug]) { before.push(c[p.slug].image || ''); delete c[p.slug]; next.set('_data/covers.json', coversText(c)); out.push({ path: '_data/covers.json', content: coversText(c) }); }
      return [...out, ...(await unused(hd, before, next)).map(path => ({ path, sha: null }))];
    });
    posts = posts.filter(x => x.path !== p.path); toast('삭제했어요. 1~2분 뒤 블로그에서도 사라져요.'); home();
  } catch (e) { toast(e.message, 'bad'); }
}

/* 임시 글을 파일로 옮기기 (다른 기기로, 또는 백업으로) */
async function push(d) {
  const pics = await Promise.all((await images.of(d.id)).map(async i => ({ ...i, data: await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(new Blob([i.data], { type: i.type })); }) })));
  const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ kind: 'blog-draft', draft: d, pics })], { type: 'application/json' })), download: `임시글-${slugify(d.title) || d.id}.json` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
}
function pull() {
  const f = h('input', { type: 'file', accept: '.json,application/json', onchange: async () => {
    try {
      const x = JSON.parse(await f.files[0].text()); if (x.kind !== 'blog-draft') throw 0;
      for (const i of x.pics) await images.save({ ...i, draft: x.draft.id, data: Uint8Array.from(atob(i.data.split(',')[1]), c => c.charCodeAt(0)).buffer });
      await drafts.save({ ...x.draft, updated: Date.now() }); home();
    } catch { toast('이 페이지에서 저장한 임시 글 파일이 아니에요.', 'bad'); }
  } }); f.click();
}

/* ---- 글 쓰는 화면 ---- */
const blank = () => ({ id: crypto.randomUUID(), folder: seoul().stamp, title: '', body: '', category: '', tags: [], hook: '', cover: '', slug: '', old: null, updated: 0 });
const from = p => { const c = covers[p.slug] || {}; return { ...blank(), title: p.title, body: p.body, category: p.categories[0] || '', tags: p.tags, hook: c.ko?.hook || '', cover: c.image || '', slug: p.slug, old: p, updated: 0 }; };

async function edit(d) {
  const pics = new Map((await images.of(d.id)).map(i => [i.path, { ...i, url: URL.createObjectURL(new Blob([i.data], { type: i.type })) }]));
  const saved = h('span.saved', { role: 'status' }, d.updated ? '저장됨' : ''), notes = h('div.notes', { hidden: true }), shots = h('div.shots', { hidden: true });
  const title = h('textarea.title', { rows: 1, placeholder: '제목', value: d.title, 'aria-label': '제목' }), body = h('textarea.body', { placeholder: '내용을 써 보세요. 그림은 붙여 넣거나 끌어다 놓으면 돼요.', value: d.body, 'aria-label': '본문', spellcheck: false });
  const frame = h('iframe', { title: '미리보기' }), view = new Preview(frame, p => pics.get(p)?.url);
  let timer, paint, dirty = false, gone = false;

  const store = async () => { clearTimeout(timer); if (!dirty || gone) return; dirty = false; d.updated = Date.now(); try { await drafts.save({ ...d }); saved.textContent = '저장됨'; saved.classList.remove('bad'); } catch { saved.textContent = '저장 안 됨'; saved.classList.add('bad'); toast('이 브라우저에 저장하지 못했어요. 남은 공간이나 비공개 창인지 확인해 주세요.', 'bad'); } };
  const draw = () => { clearTimeout(paint); paint = setTimeout(() => view.show(d.title, d.body), 180); };
  const change = () => { d.title = title.value.replace(/\n/g, ' '); d.body = body.value; dirty = true; saved.textContent = '저장 중'; clearTimeout(timer); timer = setTimeout(store, 600); draw(); check(); grow(); };
  const grow = () => { title.style.height = 'auto'; title.style.height = title.scrollHeight + 'px'; };

  let wait; const check = () => { clearTimeout(wait); wait = setTimeout(() => {
    const t = tidy(d.body), f = t.found, what = [f.math && `수식 표시 ${f.math}곳`, f.gap && `수식 앞뒤 빈 줄 ${f.gap}곳`, f.pipe && `수식 안의 | ${f.pipe}곳`, f.brk && `이어져 보일 줄바꿈 ${f.brk}곳`].filter(Boolean);
    notes.hidden = !t.count; if (t.count) notes.replaceChildren(h('span', {}, '블로그에서 다르게 보일 수 있어요: ' + what.join(', ')), h('button.small', { onclick: () => { ed.replace(tidy(ed.text).fixed); change(); } }, '고치기'));
    gallery();
  }, 500); };

  /* 그림: 위치 정보 같은 숨은 기록이 공개되지 않게 새로 그려서 저장 */
  const add = async files => {
    for (const f of files) {
      if (!f.type.startsWith('image/') && !/\.(heic|heif)$/i.test(f.name)) { toast(`${f.name}: 그림 파일만 넣을 수 있어요.`, 'bad'); continue; }
      try {
        const src = URL.createObjectURL(f), im = new Image(); im.src = src; await im.decode();
        let w = im.naturalWidth || 1200, hi = im.naturalHeight || 800, blob = f, ext = 'gif';
        if (f.type === 'image/svg+xml') { const k = Math.max(1, 1600 / w); w = Math.round(w * k); hi = Math.round(hi * k); }
        if (f.type !== 'image/gif') {
          const k = Math.min(1, 2000 / w); w = Math.round(w * k); hi = Math.round(hi * k);
          const c = h('canvas', { width: w, height: hi }), jpg = /jpe?g|hei[cf]|avif/.test(f.type) || /\.hei[cf]$/i.test(f.name), x = c.getContext('2d');
          if (jpg) { x.fillStyle = '#fff'; x.fillRect(0, 0, w, hi); } x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, hi);
          blob = await new Promise(ok => c.toBlob(ok, jpg ? 'image/jpeg' : 'image/png', .9)); ext = jpg ? 'jpg' : 'png';
        }
        URL.revokeObjectURL(src);
        if (blob.size > 20e6) { toast(`${f.name}: 20MB가 넘어 넣을 수 없어요.`, 'bad'); continue; }
        const n = Math.max(0, ...[...pics.keys()].map(p => +/(\d+)\.\w+$/.exec(p)[1])) + 1, path = `assets/img/posts/${d.folder}/${String(n).padStart(2, '0')}.${ext}`;
        const rec = { path, draft: d.id, data: await blob.arrayBuffer(), type: blob.type, w, h: hi };
        await images.save(rec); pics.set(path, { ...rec, url: URL.createObjectURL(blob) });
        const s = Math.min(1, 860 / w); ed.block(`![](/${path}){: width="${Math.round(w * s)}" height="${Math.round(hi * s)}" }`); change();
      } catch { toast(`${f.name || '그림'}: 이 브라우저가 열지 못하는 그림이에요. JPG나 PNG로 바꿔서 넣어 주세요.`, 'bad'); }
    }
    gallery(); navigator.storage?.persist?.();
  };
  /* 그림마다 설명과 크기 */
  const IMG = /^!\[([^\]]*)\]\(\/(assets\/[^)\s]+)\)(\{:[^}]*\})?[ \t]*(?:\n_(.*)_[ \t]*(?=\n|$))?/gm;
  const gallery = () => {
    if (shots.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
    const all = [...d.body.matchAll(IMG)].filter(m => pics.has(m[2])); shots.hidden = !all.length;
    shots.replaceChildren(...all.map(m => {
      const p = pics.get(m[2]), now = +/width="(\d+)"/.exec(m[3] || '')?.[1] || p.w;
      const redo = (text, width) => ed.replace(ed.text.replace(IMG, (x, alt, path, attrs, cap) => { if (path !== m[2]) return x; const w = width || +/width="(\d+)"/.exec(attrs || '')?.[1] || p.w, t = text ?? (cap || alt), a = t.replace(/[\[\]]/g, ''); return `![${a}](/${path}){: width="${w}" height="${Math.round(p.h * w / p.w)}" }` + (t ? `\n_${t}_` : ''); }));
      return h('div.shot', {}, h('img', { src: p.url, alt: '' }), h('input', { value: (m[4] || m[1]).replace(/\\_/g, '_'), placeholder: '그림 아래에 보일 설명', 'aria-label': '그림 설명', onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); }, onchange: e => { redo(e.target.value.trim().replace(/\\?_/g, '\\_')); change(); } }),
        h('select', { 'aria-label': '그림 크기', onchange: e => { redo(null, Math.round(Math.min(860, p.w) * e.target.value)); change(); } }, ...[[1, '크게'], [.65, '보통'], [.4, '작게']].map(([k, t]) => h('option', { value: k, selected: Math.abs(now - Math.min(860, p.w) * k) < 3 }, t))));
    }));
  };

  const ed = new Editor(body, { change, files: add, caret: l => view.follow(l) });
  const tool = (label, text, name, arg, cls = '') => h('button' + cls, { type: 'button', title: label, 'aria-label': label, onpointerdown: e => e.preventDefault(), onclick: () => { ed.act(name, arg); change(); } }, text);
  const pick = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: () => { add([...pick.files]); pick.value = ''; } });
  const pop = (label, text, ...kids) => { const x = h('details.pop', { name: 'tools' }, h('summary', { title: label, 'aria-label': label, onpointerdown: e => e.preventDefault(), onclick: () => requestAnimationFrame(() => { const r = x.getBoundingClientRect(), b = x.lastChild; b.style.left = Math.max(8, Math.min(r.left, innerWidth - b.offsetWidth - 8)) + 'px'; b.style.top = r.bottom + 4 + 'px'; }) }, text), h('div.drop-menu', { onclick: () => x.open = false }, ...kids)); return x; };
  const tools = h('div.tools', { role: 'toolbar', 'aria-label': '꾸미기', onscroll: () => tools.querySelectorAll('details[open]').forEach(x => x.open = false) },
    pop('제목 크기', '제목', tool('큰 제목', '큰 제목', 'head', 2, '.h2'), tool('중간 제목', '중간 제목', 'head', 3, '.h3'), tool('작은 제목', '작은 제목', 'head', 4, '.h4')),
    tool('굵게 (Ctrl+B)', h('b', {}, '가'), 'bold'), tool('기울임 (Ctrl+I)', h('i', {}, '가'), 'italic'), tool('밑줄 (Ctrl+U)', h('u', {}, '가'), 'under'), tool('형광펜', h('mark', {}, '가'), 'mark'),
    pop('글자색', h('span.ink', {}, '가'), ...[['빨강', '#ee2323'], ['파랑', '#006dd7'], ['초록', '#409d00'], ['회색', '#666666']].map(([n, c]) => { const b = tool(n, n, 'color', c); b.style.color = c; return b; })),
    h('i.sep'), h('button.strong', { type: 'button', title: '그림 넣기', onclick: () => pick.click() }, '그림'), tool('글줄 안 수식 (Ctrl+M)', '수식', 'math', null, '.strong'), tool('따로 놓는 수식 (Ctrl+Shift+M)', '수식 블록', 'mathblock', null, '.strong'), h('i.sep'),
    tool('목록', '목록', 'ul'), tool('번호 목록', '번호', 'ol'), tool('인용', '인용', 'quote'), tool('링크 (Ctrl+K)', '링크', 'link'), tool('코드', '코드', 'codeblock'), tool('표', '표', 'table'), tool('구분선', '선', 'line'));
  const tab = (name, text) => h('button', { type: 'button', 'aria-pressed': String(name === 'write'), onclick: e => { page.dataset.view = name; for (const b of e.target.parentNode.children) b.setAttribute('aria-pressed', String(b === e.target)); if (name === 'read') { view.show(d.title, d.body); } } }, text);
  const tabs = h('div.tabs', {}, tab('write', '쓰기'), tab('read', '미리보기'));
  const back = async () => { await store(); home(); };
  const page = h('div.page', {}, h('header.bar', {}, h('button', { onclick: back, 'aria-label': '목록으로' }, '←', h('span.wide-only', {}, '목록')), saved, h('span.grow'), tabs, h('button.main', { onclick: () => sheet() }, d.old ? '고쳐 올리기' : '올리기')),
    h('div.split', {}, h('section.write', {}, tools, notes, h('div.sheet', {}, title, body), shots), h('section.read', {}, frame)), pick);
  page.dataset.view = 'write';
  show(page); grow();
  title.addEventListener('input', change); title.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); body.focus(); } });
  let typed = 0; body.addEventListener('input', () => { typed = Date.now(); view.follow(ed.line()); }); body.addEventListener('scroll', () => { if (Date.now() - typed > 900) view.ratio(body.scrollTop / Math.max(1, body.scrollHeight - body.clientHeight)); }, { passive: true });
  const keys = e => { if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') { e.preventDefault(); store().then(() => toast('이 브라우저에 저장했어요.')); } }, hide = () => { if (document.visibilityState === 'hidden') store(); };
  const away = e => { if (!e.target.closest?.('details.pop')) tools.querySelectorAll('details[open]').forEach(x => x.open = false); };
  addEventListener('keydown', keys); document.addEventListener('visibilitychange', hide); addEventListener('pagehide', store); document.addEventListener('pointerdown', away);
  leave = () => { removeEventListener('keydown', keys); document.removeEventListener('visibilitychange', hide); removeEventListener('pagehide', store); document.removeEventListener('pointerdown', away); for (const p of pics.values()) URL.revokeObjectURL(p.url); };
  if (!d.title) title.focus(); else if (matchMedia('(min-width: 900px)').matches) { body.focus(); const at = d.updated ? body.value.length : 0; body.setSelectionRange(at, at); if (!at) body.scrollTop = 0; }
  await view.open(); view.show(d.title, d.body); check();

  /* 올리기 전 마지막 화면 */
  async function sheet() {
    await store();
    if (!d.title.trim()) { toast('제목을 써 주세요.', 'bad'); return title.focus(); }
    if (!d.body.trim()) { toast('내용을 써 주세요.', 'bad'); return body.focus(); }
    if (!posts.length && !offline) try { await load(); } catch {}
    const count = k => { const m = new Map(); for (const p of posts) for (const x of p[k]) m.set(x, (m.get(x) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]).map(x => x[0]); };
    const cats = [...new Set([...['논문 리뷰', '선형대수학', '확률과 통계', '신기한 것'], ...count('categories'), d.category].filter(Boolean))], known = count('tags');
    const touch = () => { dirty = true; clearTimeout(timer); timer = setTimeout(store, 600); };
    const catBox = h('div.chips'), tagBox = h('div.chips'), sug = h('div.chips.faint'), err = h('p.err', { role: 'alert' });
    const drawCats = () => catBox.replaceChildren(...cats.map(c => h('button.chip', { type: 'button', 'aria-pressed': String(c === d.category), onclick: () => { d.category = c; touch(); drawCats(); card(); } }, c)),
      h('button.chip.plus', { type: 'button', onclick: e => { const i = h('input.chip', { placeholder: '새 카테고리 이름', maxLength: 30, onblur: done, onkeydown: k => { if (k.key === 'Enter' && !k.isComposing) { k.preventDefault(); done(); } } }); let once = false; function done() { if (once) return; once = true; const v = i.value.normalize('NFC').trim(); if (v && slugify(v)) { if (!cats.includes(v)) cats.push(v); d.category = v; touch(); } drawCats(); card(); } e.target.replaceWith(i); i.focus(); } }, '+ 새 카테고리'));
    const addTags = s => { for (const t of s.normalize('NFC').split(/[,#\n]/).map(x => x.trim()).filter(Boolean)) if (!d.tags.includes(t)) d.tags = [...d.tags, t]; touch(); drawTags(); };
    const tagIn = h('input', { placeholder: '태그를 쓰고 Enter', 'aria-label': '태그', oninput: () => { if (/,/.test(tagIn.value)) { addTags(tagIn.value); tagIn.value = ''; } drawSug(); }, onkeydown: e => { if (e.isComposing) return; if (e.key === 'Enter') { e.preventDefault(); addTags(tagIn.value); tagIn.value = ''; drawSug(); } else if (e.key === 'Backspace' && !tagIn.value && d.tags.length) { d.tags = d.tags.slice(0, -1); touch(); drawTags(); } } });
    const drawTags = () => { tagBox.replaceChildren(...d.tags.map(t => h('button.chip.on', { type: 'button', 'aria-label': `${t} 태그 빼기`, onclick: () => { d.tags = d.tags.filter(x => x !== t); touch(); drawTags(); } }, t + ' ×'))); drawSug(); };
    const drawSug = () => { const q = tagIn.value.trim().toLowerCase(); sug.replaceChildren(...known.filter(t => !d.tags.includes(t) && t.toLowerCase().includes(q)).slice(0, 8).map(t => h('button.chip', { type: 'button', onclick: () => { addTags(t); tagIn.value = ''; drawSug(); } }, t))); };

    const inText = [...d.body.matchAll(/!\[([^\]]*)\]\((\/assets\/[^)\s]+)\)/g)].map(m => m[2]).filter((x, i, a) => a.indexOf(x) === i);
    const kinds = { '논문 리뷰': 'paper', '선형대수학': 'algebra', '확률과 통계': 'prob', '신기한 것': 'odd' };
    const src = p => pics.get(p.slice(1))?.url || BASE + p.slice(1);
    const face = h('div.cover'), small = h('div.small-title'), kind = h('small');
    const card = () => { const at = d.cover || inText[0] || '', photo = at.startsWith('/'); face.className = 'cover' + (photo ? ' photo' : ''); face.replaceChildren(h('img', { src: photo ? src(at) : `${BASE}assets/img/covers/${at || 'default-' + (kinds[d.category] || 'odd')}.svg`, alt: '' }), ...(d.hook.trim() ? [h('p', {}, d.hook.trim())] : [])); small.textContent = d.title; kind.textContent = d.category || '카테고리'; };
    const hook = h('textarea', { rows: 2, maxLength: 60, value: d.hook, placeholder: '예: 보통은 3층, 여기는 1000층', 'aria-label': '표지 문구', oninput: () => { d.hook = hook.value.split('\n').slice(0, 2).join('\n'); if (hook.value !== d.hook) hook.value = d.hook; touch(); card(); } });
    const choose = h('div.covers'); const drawCovers = () => choose.replaceChildren(...[['', '자동'], ...(d.cover && !d.cover.startsWith('/') ? [[d.cover, '지금 표지']] : []), ...inText.map((p, i) => [p, `그림 ${i + 1}`])].map(([p, t]) => h('button.pick', { type: 'button', 'aria-pressed': String(d.cover === p), onclick: () => { d.cover = p; touch(); drawCovers(); card(); } }, p ? h('img', { src: p.startsWith('/') ? src(p) : `${BASE}assets/img/covers/${p}.svg`, alt: '' }) : h('span', {}, '자동'), h('small', {}, t))));
    const slugOf = () => { let s = slugify(d.slugText ?? d.title) || d.folder, base = s, n = 2; while (posts.some(p => p.slug.toLowerCase() === s.toLowerCase())) s = `${base}-${n++}`; return s; };
    const addr = h('input', { value: d.old ? d.old.slug : slugOf(), disabled: !!d.old, 'aria-label': '글 주소', onchange: () => { d.slugText = addr.value; addr.value = slugOf(); touch(); } });
    const fixes = tidy(d.body);
    const keep = assets(d.body + ' ' + d.cover), cut = d.old ? only(d.old, [...assets(d.old.body)].filter(a => !keep.has(a))).length : 0;
    const go = h('button.main', { onclick: () => { if (!d.category) { err.textContent = '카테고리를 골라 주세요.'; return; } if (tagIn.value.trim()) { addTags(tagIn.value); tagIn.value = ''; } err.textContent = ''; publish(go, dlg, err, d.old ? d.old.slug : slugOf()); } }, d.old ? '고쳐 올리기' : '블로그에 올리기');
    const dlg = h('dialog.publish', { onclose: () => dlg.remove(), oncancel: e => { if (go.disabled) e.preventDefault(); } }, h('h2', {}, d.old ? '고친 글 올리기' : '글 올리기'),
      h('div.cols', {}, h('div', {}, h('h3', {}, '카테고리'), catBox, h('h3', {}, '태그'), tagBox, tagIn, sug, h('h3', {}, '글 주소'), h('div.addr', {}, h('span', {}, '/posts/'), addr), !d.old && h('p.sub', {}, '올린 뒤에는 바꿀 수 없어요.')),
        h('div', {}, h('h3', {}, '첫 화면 카드'), h('div.postcard', {}, face, h('div.pc-body', {}, small, kind)), h('label', {}, '표지 문구 (없어도 돼요)'), hook, h('label', {}, '표지 그림'), choose)),
      fixes.count ? h('div.notes', {}, h('span', {}, `형식이 달라 보일 곳이 ${fixes.count}군데 있어요.`), h('button.small', { type: 'button', onclick: e => { ed.replace(tidy(ed.text).fixed); change(); e.target.parentNode.remove(); } }, '고치기')) : null,
      cut ? h('p.sub', {}, `글에서 뺀 그림과 파일 ${cut}개는 저장소에서도 지워요. 예전 기록에는 남아요.`) : null,
      err, h('div.row.end', {}, h('button', { type: 'button', onclick: () => { if (!go.disabled) dlg.close(); } }, '더 쓰기'), go));
    drawCats(); drawTags(); card(); drawCovers(); document.body.append(dlg); dlg.showModal(); dlg.focus();
  }

  async function publish(btn, dlg, err, slug) {
    await store();
    await busy(btn, '올리는 중', async () => {
      try {
        const now = seoul(), old = d.old, text = d.body.normalize('NFC'), used = [...pics.values()].filter(p => text.includes('/' + p.path) || d.cover === '/' + p.path);
        const path = old ? old.path : `_posts/${now.day}-${slug}.md`;
        const first = Preview.excerpt(text), excerpt = old && Preview.excerpt(old.body) === first ? old.excerpt : first;
        const file = write({ title: d.title.normalize('NFC').trim(), category: d.category, tags: d.tags, excerpt, body: text }, old, { date: now.full, slug });
        const coverAlt = d.cover.startsWith('/') ? (new RegExp(`!\\[([^\\]]*)\\]\\(${d.cover.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\)`).exec(text)?.[1] || '') : null;
        const shas = []; for (const p of used) shas.push({ path: p.path, sha: p.sha ||= await gh.blob(p.data) });
        let over = false;
        const sha = await gh.commit(`${old ? '글 고침' : '새 글'}: ${d.title.trim()}`, async hd => {
          if (old && hd.files.get(path) !== old.sha && !over) { if (!await ask('그사이 이 글이 바뀌었어요', hd.files.has(path) ? '다른 기기에서 고친 내용이 있어요. 지금 쓴 내용으로 덮어쓸까요?' : '블로그에서 이 글이 삭제됐어요. 다시 올릴까요?', '덮어쓰기', { danger: true })) throw { kind: 'stop' }; over = true; }
          if (!old && hd.files.has(path)) throw new Error('같은 주소의 글이 이미 있어요. 글 주소를 바꿔 주세요.');
          const out = [{ path, content: file }, ...shas], raw = await gh.text(hd.files.get('_data/covers.json')), c = JSON.parse(raw), had = c[slug];
          const next = coversText(setCover(c, slug, { hook: d.hook, image: d.cover, alt: coverAlt ?? (had?.image === d.cover ? had?.ko?.alt || '' : '') }));
          if (next !== raw) out.push({ path: '_data/covers.json', content: next });
          if (old && hd.files.has(path)) { // 글에서 뺀 그림은 번역문에서도 빼고, 다른 데 쓰이지 않으면 저장소에서도 지웁니다
            const was = await gh.text(hd.files.get(path)), now = assets(file), cut = new Set([...assets(was)].filter(a => !now.has(a))), change = new Map([[path, file], ['_data/covers.json', next]]);
            if (cut.size) for (const l of ['en', 'ja', 'zh']) { const f = `_${l}/${old.name}.md`; if (!hd.files.has(f)) continue; const t = await gh.text(hd.files.get(f)), u = dropImages(t, cut); if (u !== t) { change.set(f, u); out.push({ path: f, content: u }); } }
            for (const p of await unused(hd, [was, had?.image || ''], change)) if (!shas.some(x => x.path === p)) out.push({ path: p, sha: null });
          }
          return out;
        });
        gone = true; await drafts.remove(d.id); dlg.close(); done(slug, sha, !!old);
      } catch (e) { if (e.kind !== 'stop') err.textContent = e.kind === 'key' ? 'GitHub 키가 만료됐어요. 쓴 글은 저장돼 있으니, 목록의 메뉴에서 이 기기 연결을 끊고 새 키로 다시 연결해 주세요.' : e.message || '올리지 못했어요. 쓴 글은 저장돼 있어요.'; }
    });
  }
}

/* ---- 올린 뒤 ---- */
function done(slug, sha, old) {
  const state = h('p.sub', {}, sha ? '블로그에 반영하는 중이에요. 보통 1~2분 걸려요.' : '바뀐 내용이 없어요.'), see = link(url(slug), '글 보기', '.button' + (sha ? '.off' : '.main'));
  show(h('main.login', {}, h('div.card', {}, h('h1', {}, sha ? (old ? '고쳐 올렸어요' : '올렸어요') : '그대로예요'), state, see, h('button.wide', { onclick: home }, '목록으로'))));
  load().catch(() => {});
  if (!sha) return;
  let n = 0, stop = false; leave = () => { stop = true; };
  const look = async () => {
    if (stop) return; let s = 'wait'; try { s = await gh.deployed(sha); } catch {}
    if (stop) return;
    if (s === 'done') { state.textContent = '블로그에 나왔어요. 다른 언어 번역은 나중에 채워져요.'; see.className = 'button main'; return; }
    if (s === 'fail') { state.textContent = '글은 저장소에 올라갔지만 블로그에 반영하지 못했어요. GitHub의 Actions에서 까닭을 볼 수 있어요.'; return; }
    if (++n > 20) { state.textContent = '아직 반영하는 중이에요. 조금 뒤 글 보기를 눌러 확인해 주세요.'; see.className = 'button main'; return; }
    setTimeout(look, 15000);
  };
  setTimeout(look, 20000);
}

login();
