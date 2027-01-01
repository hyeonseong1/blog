// 글 쓰는 칸. 기본 입력 칸(textarea)이라 한글 입력, 되돌리기, 휴대폰 키보드가 그대로 됩니다.
export class Editor {
  constructor(el, { change, files, caret }) {
    this.el = el; let shift = false;
    el.addEventListener('keydown', e => { shift = e.shiftKey; this.keys(e); });
    el.addEventListener('input', e => { if (['insertLineBreak', 'insertParagraph'].includes(e.inputType) && !this.busy) this.enter(shift); change(); });
    for (const t of ['keyup', 'click', 'focus']) el.addEventListener(t, () => caret(this.line()));
    el.addEventListener('paste', e => {
      const d = e.clipboardData, f = [...d.files].filter(x => x.type.startsWith('image/'));
      if (f.length && !d.getData('text/plain').trim()) { e.preventDefault(); files(f); }
    });
    for (const t of ['dragover', 'dragenter']) el.addEventListener(t, e => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); el.classList.add('drop'); } });
    for (const t of ['dragleave', 'drop']) el.addEventListener(t, () => el.classList.remove('drop'));
    el.addEventListener('drop', e => { const f = [...e.dataTransfer.files]; if (f.length) { e.preventDefault(); files(f); } });
  }
  get text() { return this.el.value; }
  line(at = this.el.selectionStart) { return this.text.slice(0, at).split('\n').length - 1; }

  /** 되돌리기(Ctrl+Z)가 되도록 브라우저의 입력 명령으로 넣습니다 */
  put(s, from = this.el.selectionStart, to = this.el.selectionEnd, select) {
    const el = this.el; this.busy = true; el.focus({ preventScroll: true }); el.setSelectionRange(from, to);
    const want = el.value.slice(0, from) + s + el.value.slice(to);
    if (want !== el.value) { let ok = false; try { ok = s ? document.execCommand('insertText', false, s) : document.execCommand('delete'); } catch {} if (!ok || el.value !== want) { el.value = want; el.dispatchEvent(new Event('input')); } }
    const [a, b] = select || [s.length, s.length]; el.setSelectionRange(from + a, from + b); this.busy = false;
  }
  /** 글을 통째로 바꾸되 바뀐 곳만 고쳐 커서를 지킵니다 */
  replace(next) {
    const old = this.text; if (old === next) return;
    let a = 0, b = 0; while (a < old.length && old[a] === next[a]) a++;
    while (b < old.length - a && b < next.length - a && old[old.length - 1 - b] === next[next.length - 1 - b]) b++;
    const at = this.el.selectionStart, top = this.el.scrollTop, s = next.slice(a, next.length - b);
    this.put(s, a, old.length - b);
    const pos = at <= a ? at : Math.max(a, at + next.length - old.length); this.el.setSelectionRange(pos, pos); this.el.scrollTop = top;
  }

  state(upto) { let code = false, math = false; for (const l of this.text.slice(0, upto).split('\n')) { const t = l.trim(); if (/^(```|~~~)/.test(t) && !math) code = !code; else if (t === '$$' && !code) math = !math; } return { code, math }; }
  /** Enter는 새 문단, Shift+Enter는 줄바꿈 (티스토리와 같게). 이미 들어간 줄바꿈 뒤에 모자란 것을 채웁니다 */
  enter(shift) {
    const at = this.el.selectionStart, v = this.text, start = v.lastIndexOf('\n', at - 2) + 1, l = v.slice(start, at - 1), rest = v.slice(at).split('\n')[0], t = l.trim();
    const was = this.state(start), now = this.state(at - 1);
    if (now.code || now.math) { // 막 연 수식이나 코드는 닫는 줄까지 만들어 줌
      if (!was.code && !was.math && !rest.trim()) { const mark = t === '$$' ? '$$' : t.slice(0, 3), after = this.state(v.length); if (after.code || after.math) this.put('\n' + mark, at, at, [0, 0]); }
      return;
    }
    if (was.code || was.math) { if (!v.slice(at).startsWith('\n')) this.put('\n', at, at); return; }
    const m = /^(\s*(?:> ?)*)([-*+]|\d+[.)])( +)(.*)$/.exec(l) || /^(\s*(?:> ?)+)()()(.*)$/.exec(l);
    if (m && !shift) {
      if (!m[4].trim() && !rest.trim()) return this.put('', start, at);
      const n = /^\d/.test(m[2]) ? parseInt(m[2]) + 1 + m[2].slice(-1) : m[2];
      return this.put(m[1] + n + m[3], at, at);
    }
    if (!t || l.startsWith('|')) return;
    if (shift) return this.put('  \n', at - 1, at);
    if (!v.slice(at).startsWith('\n') || rest.trim()) this.put('\n', at, at);
    else this.el.setSelectionRange(at, at);
  }

  keys(e) {
    if (e.isComposing || e.keyCode === 229) return;
    const mod = e.ctrlKey || e.metaKey, k = e.code;
    if (mod && !e.altKey) {
      const act = { KeyB: 'bold', KeyI: 'italic', KeyU: 'under', KeyK: 'link', KeyE: 'code', KeyM: e.shiftKey ? 'mathblock' : 'math' }[k];
      if (act) { e.preventDefault(); this.act(act); }
    } else if (k === 'Tab' && !mod) {
      const a = this.el.selectionStart, s = this.text.lastIndexOf('\n', a - 1) + 1, l = this.text.slice(s).split('\n')[0], { code, math } = this.state(s);
      if (!code && !math && !/^\s*([-*+]|\d+[.)]) /.test(l)) return; // 목록과 코드 밖에서는 다음 칸으로 이동
      e.preventDefault(); const b = this.el.selectionEnd;
      if (e.shiftKey) { const n = /^ {0,4}/.exec(l)[0].length; if (n) { this.put('', s, s + n); this.el.setSelectionRange(Math.max(s, a - n), Math.max(s, b - n)); } }
      else if (code || math) this.put('    '); else { const n = /^\s*\d/.test(l) ? '   ' : '  '; this.put(n, s, s); this.el.setSelectionRange(a + n.length, b + n.length); }
    }
  }

  around(open, close, hint) {
    const { selectionStart: a, selectionEnd: b } = this.el, v = this.text, s = v.slice(a, b), core = s.trim(), lead = s.length - s.trimStart().length;
    if (v.slice(0, a).endsWith(open) && v.slice(b).startsWith(close)) return this.put(s, a - open.length, b + close.length, [0, s.length]);
    if (core.startsWith(open) && core.endsWith(close) && core.length >= open.length + close.length) { const x = core.slice(open.length, core.length - close.length); return this.put(x, a, b, [0, x.length]); }
    const x = core || hint; this.put(s.slice(0, lead) + open + x + close + (core ? s.slice(lead + core.length) : ''), a, b, [lead + open.length, lead + open.length + x.length]);
  }
  /** 앞뒤를 비우고 한 덩어리를 넣습니다 */
  block(s, select) {
    const { selectionStart: a, selectionEnd: b } = this.el, v = this.text, before = v.slice(0, a), after = v.slice(b);
    const pre = !before.trim() ? '' : '\n'.repeat(Math.max(0, 2 - /\n*$/.exec(before)[0].length)), post = '\n'.repeat(Math.max(0, 2 - /^\n*/.exec(after)[0].length));
    this.put(pre + s + post, a, b, select ? [pre.length + select[0], pre.length + select[1]] : [pre.length + s.length + post.length, pre.length + s.length + post.length]);
  }
  lines(fn) {
    const v = this.text, a = v.lastIndexOf('\n', this.el.selectionStart - 1) + 1, e = v.indexOf('\n', this.el.selectionEnd), b = e < 0 ? v.length : e;
    const s = fn(v.slice(a, b).split('\n')).join('\n'); this.put(s, a, b, this.el.selectionStart === this.el.selectionEnd ? undefined : [0, s.length]);
  }
  act(name, arg) {
    const el = this.el, pick = this.text.slice(el.selectionStart, el.selectionEnd);
    const prefix = (re, make) => this.lines(ls => { const on = ls.filter(l => l.trim()).every(l => re.test(l)) && ls.some(l => l.trim()); let n = 0; return ls.map(l => !l.trim() && ls.length > 1 ? l : on ? l.replace(re, '') : make(n++) + l.replace(/^(#{1,6} |- |\d+\. |> )/, '')); });
    ({
      bold: () => this.around('**', '**', '굵게'), italic: () => this.around('<em>', '</em>', '기울임'), under: () => this.around('<span class="ul">', '</span>', '밑줄'),
      mark: () => this.around('<span class="hl">', '</span>', '형광펜'), color: () => this.around(`<span style="color:${arg}">`, '</span>', '글자색'), strike: () => this.around('<del>', '</del>', '취소선'),
      head: () => { const p = '#'.repeat(arg) + ' '; prefix(new RegExp(`^${p}`), () => p); }, ul: () => prefix(/^- /, () => '- '), ol: () => prefix(/^\d+\. /, n => n + 1 + '. '), quote: () => prefix(/^> /, () => '> '),
      code: () => pick.includes('\n') ? this.block('```python\n' + pick.replace(/\n$/, '') + '\n```', [3, 9]) : this.around('`', '`', '코드'),
      codeblock: () => this.block('```python\n' + pick + '\n```', pick ? [3, 9] : [10, 10]),
      math: () => this.around('$$', '$$', 'x'), mathblock: () => this.block('$$\n' + (pick.trim() || 'y = f(x)') + '\n$$', [3, 3 + (pick.trim() || 'y = f(x)').length]),
      table: () => this.block('| 항목 | 값 |\n| --- | --- |\n|  |  |\n|  |  |', [2, 4]), line: () => this.block('---'),
      link: () => { const url = /^https?:\/\/\S+$/.test(pick.trim()); this.put(url ? `[링크 글](${pick.trim()})` : `[${pick || '링크 글'}](https://)`, undefined, undefined, url ? [1, 5] : [(pick || '링크 글').length + 3, (pick || '링크 글').length + 11]); },
    })[name]();
  }
}
