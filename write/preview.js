// 미리보기: 블로그와 같은 CSS와 MathJax로 그립니다. 스크립트를 막은 틀(sandbox iframe) 안이라 글에 든 코드는 실행되지 않습니다.
import './lib/purify.js';
import { blocks } from './md.js';

const HERE = new URL('.', import.meta.url).href, BASE = new URL('..', import.meta.url).pathname;
const RAW = 'https://raw.githubusercontent.com/hyeonseong1/blog/main';
window.MathJax = {
  loader: { load: ['input/tex', 'output/chtml'], paths: { mathjax: HERE + 'lib/mathjax', 'mathjax-newcm': HERE + 'lib/newcm' } },
  tex: { inlineMath: [['$', '$'], ['\\(', '\\)']], displayMath: [['$$', '$$'], ['\\[', '\\]']], tags: 'ams' },
  chtml: { fontURL: HERE + 'lib/newcm/chtml/woff2', dynamicPrefix: HERE + 'lib/newcm/chtml/dynamic' },
  startup: { typeset: false },
};
let ready;
const mathjax = () => ready ||= new Promise((ok, no) => {
  const s = document.createElement('script');
  s.src = HERE + 'lib/mathjax/startup.js'; s.onload = () => MathJax.startup.promise.then(ok, no); s.onerror = no;
  document.head.append(s);
});

export class Preview {
  constructor(frame, pictures) { this.frame = frame; this.pictures = pictures; this.made = new Map(); this.cache = new Map(); this.turn = 0; }

  async open() {
    this.frame.setAttribute('sandbox', 'allow-same-origin');
    await new Promise(ok => {
      this.frame.onload = ok;
      this.frame.srcdoc = `<!doctype html><html lang="ko-KR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="${HERE}lib/bootstrap.css"><link rel="stylesheet" href="${BASE}assets/css/jekyll-theme-chirpy.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"><link rel="stylesheet" href="${BASE}assets/css/custom.css"><link rel="stylesheet" href="${HERE}preview.css"></head>
<body><main><article class="px-1"><header><h1></h1></header><div class="content"></div></article></main></body></html>`;
    });
    const d = this.doc = this.frame.contentDocument;
    this.title = d.querySelector('h1'); this.box = d.querySelector('.content');
    d.addEventListener('click', e => { const a = e.target.closest?.('a'); if (!a) return; e.preventDefault(); if (/^https?:/.test(a.href) && !a.classList.contains('popup') && !a.getAttribute('href').startsWith('#')) window.open(a.href, '_blank', 'noopener,noreferrer'); });
  }

  async show(title, text) {
    if (!this.doc) return;
    const turn = ++this.turn;
    this.title.textContent = title || '제목'; this.title.classList.toggle('empty', !title);
    const numbered = /\\(?:tag|label|ref|eqref)\b|\\begin\{(?:equation|align|gather|multline|alignat|flalign)\}/.test(text);
    const parts = blocks(text), nodes = [], next = new Map(), left = new Map([...this.made].map(([k, v]) => [k, [...v]]));
    for (const html of parts) {
      const key = html.replace(/ data-line="\d+"/g, ''), had = !numbered && left.get(key)?.shift();
      const node = had || this.block(html);
      if (had) this.renumber(had, html);
      nodes.push(node); next.set(key, [...(next.get(key) || []), node]);
    }
    this.made = next;
    if (!text.trim()) { const p = this.doc.createElement('p'); p.className = 'empty'; p.textContent = '왼쪽에 쓰면 블로그에 보일 모습이 여기 나와요.'; nodes.push(p); }
    const now = [...this.box.children];
    let i = 0;
    for (const n of nodes) { if (now[i] !== n) { this.box.insertBefore(n, this.box.children[i] || null); } i = [...this.box.children].indexOf(n) + 1; now.splice(0, now.length, ...this.box.children); }
    const keep = new Set(nodes); for (const n of [...this.box.children]) if (!keep.has(n)) n.remove();
    await this.math(turn, numbered);
  }

  renumber(node, html) { const a = [...html.matchAll(/ data-line="(\d+)"/g)].map(m => m[1]); (node.matches('[data-line]') ? [node, ...node.querySelectorAll('[data-line]')] : [...node.querySelectorAll('[data-line]')]).forEach((e, i) => e.dataset.line = a[i]); }

  block(html) {
    const wrap = this.doc.createElement('div'); wrap.className = 'block';
    wrap.append(this.doc.adoptNode(DOMPurify.sanitize(html, { RETURN_DOM_FRAGMENT: true, ADD_TAGS: ['iframe'], ADD_ATTR: ['target', 'allowfullscreen'], FORBID_TAGS: ['style', 'form'] })));
    for (const f of wrap.querySelectorAll('iframe')) { const b = this.doc.createElement('p'); b.className = 'embed'; b.textContent = '▶ 영상: ' + (f.getAttribute('src') || ''); f.replaceWith(b); }
    for (const im of wrap.querySelectorAll('img')) {
      const src = im.getAttribute('src') || '', path = decodeURI(src).replace(/^\//, ''), mine = this.pictures(path);
      if (mine) im.src = mine;
      else if (src.startsWith('/assets/')) { im.onerror = () => { im.onerror = null; im.src = RAW + src; }; im.src = BASE + src.slice(1); }
      if (!im.closest('a')) { const a = this.doc.createElement('a'); a.className = 'popup img-link'; im.replaceWith(a); a.append(im); }
    }
    for (const t of wrap.querySelectorAll('table')) { const w = this.doc.createElement('div'); w.className = 'table-wrapper'; t.replaceWith(w); w.append(t); }
    /* $x$ 처럼 쓴 수식도 블로그에서는 MathJax가 그립니다 */
    const walk = this.doc.createTreeWalker(wrap, 4), texts = [];
    while (walk.nextNode()) if (!walk.currentNode.parentElement.closest('code, pre, .kd-math')) texts.push(walk.currentNode);
    for (const t of texts) {
      if (!t.data.includes('$')) continue;
      const bits = t.data.split(/(?<!\\)\$((?:[^$\\]|\\[\s\S])+)\$/);
      if (bits.length < 3) continue;
      t.replaceWith(...bits.map((b, i) => { if (!(i % 2)) return b; const s = this.doc.createElement('span'); s.className = 'kd-math'; s.dataset.tex = b; s.textContent = `$${b}$`; return s; }));
    }
    return wrap;
  }

  async math(turn, numbered) {
    const todo = [...this.box.querySelectorAll('.kd-math')].filter(e => numbered || !e.dataset.done);
    if (!todo.length) return;
    try { await mathjax(); } catch { return; }
    if (turn !== this.turn && numbered) return;
    if (numbered) MathJax.texReset();
    const em = parseFloat(this.frame.contentWindow.getComputedStyle(this.box).fontSize) || 17;
    for (const e of todo) {
      const tex = e.dataset.tex, display = !!e.dataset.display, key = display + tex;
      let out = !numbered && this.cache.get(key);
      if (!out) {
        try { out = await MathJax.tex2chtmlPromise(tex, { display, em, ex: em / 2, containerWidth: this.box.clientWidth || 700 }); } catch { continue; }
        if (numbered && turn !== this.turn) return;
        if (!numbered) { if (this.cache.size > 3000) this.cache.clear(); this.cache.set(key, out); }
      }
      if (!e.isConnected && numbered) return;
      e.replaceChildren(this.doc.importNode(out, true)); e.dataset.done = '1';
    }
    const sheet = MathJax.chtmlStylesheet();
    if (!sheet.isConnected) document.head.append(sheet); // 붙어 있어야 새로 쓴 글자의 모양이 더해집니다
    const text = [...sheet.sheet.cssRules].map(r => r.cssText).join('\n');
    let st = this.doc.getElementById('mjx'); if (!st) { st = this.doc.createElement('style'); st.id = 'mjx'; this.doc.head.append(st); }
    if (st.textContent !== text) st.textContent = text;
  }

  /** 쓰고 있는 줄이 보이게 */
  follow(line) {
    if (!this.doc) return;
    let at = null;
    for (const e of this.box.querySelectorAll('[data-line]')) { if (+e.dataset.line <= line) at = e; else break; }
    const w = this.frame.contentWindow, h = w.innerHeight;
    if (!at) return w.scrollTo({ top: 0 });
    const r = at.getBoundingClientRect();
    if (r.bottom < 40 || r.top > h - 60 || (r.height < h && r.bottom > h)) w.scrollTo({ top: w.scrollY + r.top - h * .35 });
  }
  ratio(x) { const w = this.frame.contentWindow, d = this.doc?.documentElement; if (d) w.scrollTo({ top: x * (d.scrollHeight - w.innerHeight) }); }
  /** 글의 첫 문단에서 짧은 소개를 뽑습니다 (검색과 공유에 쓰임) */
  static excerpt(text) {
    const box = new DOMParser().parseFromString('', 'text/html').body; let out = '';
    for (const html of blocks(text)) {
      box.innerHTML = DOMPurify.sanitize(html);
      const p = box.firstElementChild; if (!p || p.tagName !== 'P') continue;
if (p.querySelector('img')) p.querySelectorAll('img, em').forEach(e => e.remove());
      p.querySelectorAll('.footnote-ref').forEach(e => e.remove());
      p.querySelectorAll('.kd-math').forEach(e => e.textContent = e.dataset.tex.replace(/\\(?:underline|mathbf|mathrm|text|vec|hat|bar|mathcal|mathbb|boldsymbol)\b\s*/g, '').replace(/[{}$\\]/g, ''));
      const t = p.textContent.replace(/\s+/g, ' ').trim(); if (t) out += (out ? ' ' : '') + t;
      if (out.length >= 90) break;
    }
    return out.slice(0, 160).trim();
  }
}
