// 블로그(kramdown)와 같은 방식으로 마크다운을 그립니다. 브라우저와 node 양쪽에서 돌아갑니다.
import MarkdownIt from './lib/markdown-it.mjs';
import footnote from './lib/markdown-it-footnote.mjs';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PIPE = /^(?:\||.*?[^\\]\|)/, SEP = /^[+|: \t-]*-[+|: \t-]*$/;
export const md = new MarkdownIt({ html: true, linkify: false, typographer: false });
md.use(footnote);
md.disable(['emphasis', 'strikethrough', 'table', 'code']);

const line = (s, n) => s.src.slice(s.bMarks[n] + s.tShift[n], s.eMarks[n]);
const mark = (t, n) => { t.map = [n, n + 1]; return t; };

/* 따로 놓는 수식: 문단 첫머리의 $$ ... $$ 뒤가 비어 있을 때만 */
md.block.ruler.before('fence', 'kd_math', (s, start, end, silent) => {
  if (!line(s, start).startsWith('$$')) return false;
  let text = '', n = start;
  for (; n < end; n++) { text += (n > start ? '\n' : '') + line(s, n); if (text.indexOf('$$', 2) > 0) break; }
  const m = /^\$\$([\s\S]*?)\$\$[ \t]*$/.exec(text);
  if (!m || (n + 1 < end && !s.isEmpty(n + 1) && !/^\{:/.test(line(s, n + 1)))) return false;
  if (silent) return true;
  const t = mark(s.push('kd_math', 'div', 0), start); t.content = m[1].trim(); t.block = true;
  s.line = n + 1;
  return true;
}, { alt: [] });
md.renderer.rules.kd_math = (ts, i) => `<div class="kd-math"${attrLine(ts[i])} data-tex="${esc(ts[i].content)}" data-display="1">${esc('\\[' + ts[i].content + '\\]')}</div>`;

/* 표: 이어진 줄마다 | 가 있으면 표입니다 */
md.block.ruler.before('paragraph', 'kd_table', (s, start, end, silent) => {
  if (silent) return false;
  let n = start;
  const rows = [];
  for (; n < end && !s.isEmpty(n); n++) {
    const l = line(s, n);
    if (/^\{:/.test(l)) break;
    if (!PIPE.test(l)) return false;
    rows.push([n, l]);
  }
  if (!rows.length) return false;
  const lead = /^\s*\|/.test(rows[0][1]);
  let head = [], body = [], align = null;
  for (const [i, l] of rows) {
    if (SEP.test(l)) {
      if (!body.length) continue;
      if (!align && !head.length) { head = body; body = []; align = [...l.matchAll(/[ \t]?(:?)-+(:?)[ \t]?/g)].map(m => m[1] && m[2] ? 'center' : m[1] ? 'left' : m[2] ? 'right' : ''); }
      continue;
    }
    const cells = ['']; // 코드 안의 | 는 칸 구분이 아닙니다
    for (const part of l.split(/(`+[^`]*`+)/)) {
      if (part[0] === '`') { cells[cells.length - 1] += part; continue; }
      const [f, ...rest] = part.split(/(?<!\\)\|/).map(x => x.replace(/\\\|/g, '|'));
      cells[cells.length - 1] += f; cells.push(...rest);
    }
    if (lead && !cells[0].trim()) cells.shift();
    if (cells.length && !cells[cells.length - 1].trim()) cells.pop();
    body.push([i, cells.map(c => c.trim())]);
  }
  if (!head.length && !body.length) return false;
  const width = Math.max(...[...head, ...body].map(r => r[1].length));
  const group = (list, tag, cell) => {
    if (!list.length) return;
    s.push(tag + '_open', tag, 1);
    for (const [i, cells] of list) {
      mark(s.push('tr_open', 'tr', 1), i);
      for (let c = 0; c < width; c++) {
        const o = s.push(cell + '_open', cell, 1);
        if (align && align[c]) o.attrSet('style', 'text-align: ' + align[c]);
        const t = s.push('inline', '', 0); t.content = cells[c] || ''; t.map = [i, i + 1]; t.children = [];
        s.push(cell + '_close', cell, -1);
      }
      s.push('tr_close', 'tr', -1);
    }
    s.push(tag + '_close', tag, -1);
  };
  mark(s.push('table_open', 'table', 1), start);
  group(head, 'thead', 'th'); group(body, 'tbody', 'td');
  s.push('table_close', 'table', -1);
  s.line = n;
  return true;
});

/* 글줄 안 수식 */
md.inline.ruler.before('escape', 'kd_math', (s, silent) => {
  if (s.src.startsWith('\\$$', s.pos) && s.src.indexOf('$$', s.pos + 3) > 0) { s.pos++; return true; } // \$$ 로 시작하면 한 줄에 홀로 있어도 글줄 안 수식
  if (!s.src.startsWith('$$', s.pos)) return false;
  const e = s.src.indexOf('$$', s.pos + 2);
  if (e < 0 || e + 2 > s.posMax) return false;
  if (!silent) { const t = s.push('kd_math_inline', 'span', 0); t.content = s.src.slice(s.pos + 2, e).trim(); }
  s.pos = e + 2;
  return true;
});
md.renderer.rules.kd_math_inline = (ts, i) => `<span class="kd-math" data-tex="${esc(ts[i].content)}">${esc('\\(' + ts[i].content + '\\)')}</span>`;

/* 굵게, 기울임: 닫는 표시 앞이 괄호여도 됩니다 (**용어(term)**는) */
const open = [];
const emph = (s, silent) => {
  const ch = s.src[s.pos];
  if (ch !== '*' && ch !== '_' && ch !== '~') return false;
  const two = s.src[s.pos + 1] === ch;
  if (ch === '~' && !two) return false;
  const attempt = size => {
    const tag = ch === '~' ? 'del' : size === 2 ? 'strong' : 'em', from = s.pos + size;
    if (from >= s.posMax || /\s/.test(s.src[from]) || open.includes(tag)) return false;
    if (ch === '_' && /\p{L}-?\p{L}*$/u.test(s.src.slice(0, s.pos))) return false;
    const old = s.pos, delim = ch.repeat(size);
    let found = -1;
    open.push(tag);
    for (s.pos = from; s.pos < s.posMax;) {
      const p = s.pos;
      if (p > from && s.src.startsWith(delim, p) && !/\s/.test(s.src[p - 1]) &&
        !(size === 1 && s.src[p + 1] === ch && s.src[p + 2] !== ch) &&
        !(ch === '_' && /[\p{L}\p{N}]/u.test(s.src[p + size] || ''))) { found = p; break; }
      s.md.inline.skipToken(s);
    }
    s.pos = old;
    if (found >= 0) {
      if (!silent) {
        const max = s.posMax;
        s.push(tag + '_open', tag, 1);
        s.pos = from; s.posMax = found; s.md.inline.tokenize(s);
        s.posMax = max;
        s.push(tag + '_close', tag, -1);
      }
      s.pos = found + size;
    }
    open.pop();
    return found >= 0;
  };
  if (attempt(two ? 2 : 1)) return true;
  if (two && ch !== '~' && !open.includes('em')) { s.pos++; const ok = attempt(1); if (ok) { if (!silent) { /* 앞의 * 하나는 글자 */ } return ok; } s.pos--; }
  const n = two ? 2 : 1;
  if (!silent) s.pending += s.src.slice(s.pos, s.pos + n);
  s.pos += n;
  return true;
};
md.inline.ruler.after('backticks', 'kd_emph', emph);

/* 그림이나 링크 바로 뒤의 {: width="300" .class } */
const readAttrs = text => {
  const out = [], cls = [];
  for (const m of text.matchAll(/([\w-]+)="([^"]*)"|\.([\w-]+)/g)) m[3] ? cls.push(m[3]) : out.push([m[1], m[2]]);
  if (cls.length) out.push(['class', cls.join(' ')]);
  return out;
};
md.core.ruler.after('inline', 'kd_attrs', s => {
  for (const t of s.tokens) {
    if (!t.children) continue;
    for (let i = 1; i < t.children.length; i++) {
      const c = t.children[i], m = c.type === 'text' && /^\{:([^}]*)\}/.exec(c.content);
      if (!m) continue;
      let p = t.children[i - 1];
      if (p.nesting === -1) { let d = 0, j = i - 1; do { d -= t.children[j].nesting; } while (d && j--); p = t.children[j]; }
      for (const [k, v] of readAttrs(m[1])) p.attrJoin && k === 'class' ? p.attrJoin(k, v) : p.attrSet(k, v);
      c.content = c.content.slice(m[0].length);
    }
  }
  /* 문단 끝줄의 {: .prompt-tip } 은 그 덩어리 전체에 */
  for (let i = 0; i < s.tokens.length; i++) {
    const t = s.tokens[i];
    if (t.type !== 'inline' || s.tokens[i - 1].type !== 'paragraph_open') continue;
    const m = /(?:^|\n)\{:([^}]*)\}\s*$/.exec(t.content);
    if (!m) continue;
    let target = s.tokens[i - 1], alone = m.index === 0;
    if (alone) { let j = i - 2, d = 0; if (j < 0) continue; do { d -= s.tokens[j].nesting; } while (d && j--); target = s.tokens[j]; }
    else if (/blockquote_open/.test(s.tokens[i - 2]?.type)) target = s.tokens[i - 2];
    for (const [k, v] of readAttrs(m[1])) k === 'class' ? target.attrJoin(k, v) : target.attrSet(k, v);
    if (alone) { s.tokens.splice(i - 1, 3); i -= 2; continue; }
    const cs = t.children;
    while (cs.length && (/^\{:/.test(cs[cs.length - 1].content) || /break/.test(cs[cs.length - 1].type) || !cs[cs.length - 1].content && cs[cs.length - 1].type === 'text')) cs.pop();
  }
});

/* 원문의 몇째 줄인지 남겨 미리보기가 따라 움직이게 합니다 */
const attrLine = t => t.map && !t.hidden ? ` data-line="${t.map[0]}"` : '';
const base = md.renderer.renderToken.bind(md.renderer);
md.renderer.renderToken = (ts, i, o) => { const t = ts[i]; if (t.nesting === 1 && t.map && t.block) t.attrSet('data-line', String(t.map[0])); return base(ts, i, o); };
md.renderer.rules.fence = (ts, i) => {
  const t = ts[i], lang = (t.info || '').trim().split(/\s/)[0];
  return `<div class="language-${esc(lang || 'plaintext')} highlighter-rouge"${attrLine(t)}><div class="code-header"><span data-label-text="${esc(lang || '코드')}"></span></div><div class="highlight"><code><pre>${esc(t.content)}</pre></code></div></div>`;
};

/** 글 → 맨 위 덩어리마다 HTML 한 조각 */
export function blocks(text) {
  open.length = 0;
  const env = {}, tokens = md.parse(text, env), out = [];
  for (let i = 0, from = 0, depth = 0; i < tokens.length; i++) {
    depth += tokens[i].nesting;
    if (depth === 0) { out.push(md.renderer.render(tokens.slice(from, i + 1), md.options, env)); from = i + 1; }
  }
  return out;
}

/* ---- 블로그 형식과 다른 곳 찾기 ---- */

/** 글을 [종류, 내용] 으로 나눕니다: text 줄, 그대로 둘 code/math 줄 */
function scan(text) {
  const out = []; let code = null, math = false;
  for (const l of text.split('\n')) {
    const t = l.trim(), f = /^(```+|~~~+)/.exec(t);
    if (code) { out.push(['code', l]); if (f && t.startsWith(code)) code = null; continue; }
    if (f && !math) { code = f[1]; out.push(['code', l]); continue; }
    if (t === '$$') { out.push([math ? 'close' : 'open', l]); math = !math; continue; }
    out.push([math ? 'math' : 'text', l]);
  }
  return out;
}
const outside = (l, fn) => l.split(/(`+[^`]*`+|\$\$.+?\$\$)/).map((p, i) => i % 2 ? p : fn(p)).join(''); // 코드와 이미 맞는 수식은 건드리지 않음
const TEXISH = /[\\^_={}<>+]|^[A-Za-z](?:['\d]|\([^)]*\))?$/, KO = /[가-힣]/;
const PLAIN = /^(?!\s*$|\s*(?:[-*+]|\d+[.)])\s|\s*[#>|]|\s*!\[|\s*<|\s*\{:|\s*\[\^|.*  $)/;

/** 고칠 곳의 수와 고친 글. 이미 형식에 맞는 글은 그대로 돌려줍니다. */
export function tidy(text) {
  const found = { math: 0, gap: 0, pipe: 0, brk: 0 };
  /* 여러 줄에 걸친 \[ ... \] 를 먼저 $$ 로 */
  let src = text.replace(/^[ \t]*\\\[[ \t]*\n([\s\S]*?)\n[ \t]*\\\][ \t]*$/gm, (m, x) => { found.math++; return '$$\n' + x.trim() + '\n$$'; });
  const rows = scan(src).map(([k, l]) => {
    if (k !== 'text') return [k, l];
    let one = /^\s*\\\[(.+)\\\]\s*$/.exec(l);
    if (one && !KO.test(one[1]) && /[\\^_=]/.test(one[1])) { found.math++; return ['block', '$$\n' + one[1].trim() + '\n$$']; }
    l = outside(l, p => p
      .replace(/\\\((.+?)\\\)/g, (m, x) => KO.test(x) || !TEXISH.test(x.trim()) ? m : (found.math++, '$$' + x.trim() + '$$'))
      .replace(/(?<![\\$])\$(?![\s$])([^$\n]*?[^$\s\\])\$(?![\d$])/g, (m, x) => TEXISH.test(x) ? (found.math++, '$$' + x + '$$') : m));
    if (!/^\s*\|/.test(l)) l = l.replace(/\$\$(.+?)\$\$/g, (m, x) => { const y = x.replace(/\\\|/g, '\\Vert ').replace(/\|/g, '\\vert '); if (y !== x) { found.pipe++; return '$$' + y.trim() + '$$'; } return m; });
    return ['text', l];
  });
  const out = [];
  rows.forEach(([k, l], i) => {
    const prev = rows[i - 1], next = rows[i + 1];
    if ((k === 'open' || k === 'block') && prev && prev[1].trim()) { out.push(''); if (k === 'open') found.gap++; }
    if (k === 'text' && PLAIN.test(l) && next && next[0] === 'text' && PLAIN.test(next[1] + '.') && next[1].trim() && !/ {2}$/.test(l)) { found.brk++; l = l.trimEnd() + '  '; }
    out.push(l);
    if ((k === 'close' || k === 'block') && next && next[1].trim() && !/^\s*\{:/.test(next[1]) && !['open', 'block'].includes(next[0])) { out.push(''); if (k === 'close') found.gap++; }
  });
  const fixed = out.join('\n');
  return { fixed, found, count: Object.values(found).reduce((a, b) => a + b, 0) };
}
