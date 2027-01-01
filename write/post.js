// 글 파일(_posts/날짜-주소.md)과 표지 목록(_data/covers.json)을 블로그가 쓰는 모양 그대로 읽고 씁니다.
const str = v => JSON.stringify(v), list = a => '[' + a.map(str).join(', ') + ']';
const pad = n => String(n).padStart(2, '0');
/** 한국 시각 */
export function seoul(t = Date.now()) {
  const d = new Date(t + 9 * 3600e3), day = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`, time = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
  return { day, full: `${day} ${time} +0900`, stamp: (day + '-' + time).replace(/(\d{4})-(\d\d)-(\d\d)-(\d\d):(\d\d):(\d\d)/, '$1$2$3-$4$5$6') };
}
export const slugify = t => t.normalize('NFC').replace(/[^\p{L}\p{N}_]+/gu, '-').replace(/^-+|-+$/g, '');

const value = v => { v = v.trim(); try { return JSON.parse(v); } catch { return v.replace(/^["']|["']$/g, ''); } };
const array = v => { const x = value(v); return Array.isArray(x) ? x : String(x).replace(/^\[|\]$/g, '').split(',').map(s => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean); };

export function parse(path, raw) {
  const m = /^---\n([\s\S]*?\n)---\n([\s\S]*)$/.exec(raw);
  if (!m) return null;
  const get = k => new RegExp(`^${k}:[ \\t]*(.*)$`, 'm').exec(m[1])?.[1] ?? '';
  const name = path.replace(/^_posts\//, '').replace(/\.md$/, '');
  return { path, name, fm: m[1], title: String(value(get('title'))), date: get('date').trim(), slug: String(value(get('slug'))) || name.slice(11), categories: array(get('categories')), tags: array(get('tags')), excerpt: String(value(get('excerpt'))), body: m[2].replace(/^\n+/, '').replace(/\n+$/, '') };
}
/** d: {title, category, tags, excerpt, body}, old: 고치는 글이면 parse 결과 */
export function write(d, old, { date, slug } = {}) {
  let fm = old ? old.fm : `title: \ndate: ${date}\nslug: ${str(slug)}\ncategories: \ntags: \nexcerpt: \n`;
  const set = (k, v) => { const re = new RegExp(`^${k}:.*$`, 'm'); fm = re.test(fm) ? fm.replace(re, () => `${k}: ${v}`) : fm + `${k}: ${v}\n`; };
  if (!old || d.title !== old.title) set('title', str(d.title));
  const cats = old ? [d.category, ...old.categories.slice(1).filter(c => c !== d.category)] : [d.category];
  if (!old || cats.join('\n') !== old.categories.join('\n')) set('categories', list(cats));
  if (!old || d.tags.join('\n') !== old.tags.join('\n')) set('tags', list(d.tags));
  if (!old || d.excerpt !== old.excerpt) set('excerpt', str(d.excerpt));
  return `---\n${fm}---\n\n${d.body.replace(/^\n+|\s+$/g, '')}\n`;
}

const obj = o => o && typeof o === 'object' && !Array.isArray(o) ? '{' + Object.entries(o).map(([k, v]) => str(k) + ': ' + obj(v)).join(', ') + '}' : Array.isArray(o) ? '[' + o.map(obj).join(', ') + ']' : str(o);
export const coversText = c => '{\n' + Object.entries(c).map(([k, v]) => typeof v === 'object' ? `${str(k)}: {\n${Object.entries(v).map(([a, b]) => `  ${str(a)}: ${obj(b)}`).join(',\n')}\n}` : `${str(k)}: ${str(v)}`).join(',\n') + '\n}\n';

/** 표지와 문구를 반영한 새 covers. 문구를 바꾸면 옛 번역은 지워 두어, 번역 점검이 새로 채우게 합니다. */
export function setCover(covers, slug, { hook, image, alt }) {
  const old = covers[slug], next = { ...(old || {}) };
  hook = hook.trim().replace(/[ \t]*\n[ \t]*/g, '\n');
  if (image) next.image = image; else delete next.image;
  if (image !== old?.image) delete next.width;
  const was = old?.ko?.hook || '', wasAlt = old?.ko?.alt || '';
  if (hook !== was || alt !== wasAlt) { next.ko = { ...(hook ? { hook } : {}), ...(alt ? { alt } : {}) }; for (const l of ['en', 'ja', 'zh']) delete next[l]; }
  if (next.ko && !Object.keys(next.ko).length) delete next.ko;
  const out = { ...covers };
  if (Object.keys(next).length) out[slug] = next; else delete out[slug];
  return out;
}

/* ---- 글에 쓰인 그림과 파일 ---- */
const plain = s => { try { return decodeURIComponent(s).normalize('NFC'); } catch { return s; } };
/** 글이나 설정에 적힌 그림, 파일 경로들 */
export const assets = text => new Set([...text.matchAll(/assets\/(?:img\/posts|files)\/[^\s)"'<>\]]+/g)].map(m => plain(m[0])));
/** 번역문에서 그림 줄과 그 설명을 뺍니다 (원문에서 뺀 그림이 번역에 깨진 채 남지 않게) */
export function dropImages(md, paths) {
  const out = []; let after = 0; // 1: 방금 그림 줄을 뺌, 2: 설명까지 지남
  for (const l of md.split('\n')) {
    if (after === 1 && /^\s*(_.*_|<em>.*<\/em>)\s*$/.test(l)) { after = 2; continue; }
    if (after && !l.trim() && !(out.at(-1) || '').trim()) { after = 0; continue; }
    after = 0;
    const left = l.replace(/!\[[^\]]*\]\(([^)\s]+)\)(\{:[^}]*\})?/g, (m, src) => paths.has(plain(src.replace(/^.*?(?=assets\/)/, ''))) ? '' : m);
    if (left !== l && !left.trim()) { after = 1; continue; }
    out.push(left);
  }
  return out.join('\n');
}
