#!/usr/bin/env python3
"""글 번역용 도구. 수식, 코드, 링크, 이미지는 자리표로 빼 두어 번역해도 그대로 남습니다.

  python3 -I tools/i18n.py status    번역이 없거나, 원문이 바뀌어 다시 번역할 줄이 있는 글 보기
  python3 -I tools/i18n.py extract   그 글들의 문장을 tools/i18n/src/<글>.txt 로 뽑기 (이미 한 번역은 번호를 맞춰 남김)
  python3 -I tools/i18n.py build     번역을 모아 _en _ja _zh 폴더의 글을 만들고, 빠진 것을 검사하기

번역은 tools/i18n/<en|ja|zh>/<글>.txt 에 뽑은 파일과 같은 번호로 적습니다: 한 줄에 '번호|번역문'.
{1} 같은 자리표와 <b> </b> 표시는 빠짐없이 그대로 둡니다. T는 제목입니다.
"""
import json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
T = ROOT / "tools" / "i18n"
LANGS = {"en": "en", "ja": "ja-JP", "zh": "zh-CN"}
KO = re.compile("[가-힣ㄱ-ㅎㅏ-ㅣ]")
TAGS = [("<strong>", "</strong>", "b"), ("<em>", "</em>", "i"), ('<span class="hl">', "</span>", "h"),
        ('<span class="ul">', "</span>", "u"), ("<del>", "</del>", "s"), ("<small>", "</small>", "sm")]


def hide(line):
    """줄 → (번역할 글, 자리표 목록)"""
    keep = []
    def put(x): keep.append(x); return "{%d}" % len(keep)
    s = re.sub(r"\\?\$\$.+?\$\$", lambda m: put(m[0]), line)
    s = re.sub(r"`[^`]+`", lambda m: put(m[0]), s)
    s = re.sub(r"(?<![\\*])\*\*(?=\S)(.+?)(?<![\\\s])\*\*", r"<strong>\1</strong>", s)  # 직접 쓴 **굵게**, *기울임*
    s = re.sub(r"(?<![\\*])\*(?=[^\s*])([^*]+?)(?<![\\\s])\*(?!\*)", r"<em>\1</em>", s)
    s = re.sub(r"\]\([^)\s]*\)(\{:[^}]*\})?", lambda m: "]" + put(m[0][1:]), s)
    s = re.sub(r"(?<!\()https?://[^\s<\])]+", lambda m: put(m[0]), s)
    stack = []
    def tag(m):
        t = m[0]
        if t.startswith("</"):
            return "</%s>" % (stack.pop() if stack else "?")
        for o, _, n in TAGS:
            if t == o: stack.append(n); return "<%s>" % n
        if t.startswith("<span"): keep.append(t); stack.append("c%d" % len(keep)); return "<c%d>" % len(keep)
        return put(t)
    s = re.sub(r"</?(?:strong|em|span|del|small)\b[^>]*>", tag, s)
    s = re.sub(r"<(?:br|/?summary|/?details)[^>]*>", lambda m: put(m[0]), s)
    s = re.sub(r"\\([\\`*_\[\]|~$.)#+:{%-])", r"\1", s).replace("&lt;", "‹").replace("&gt;", "›").replace("&amp;", "&")
    return s, keep


def esc(t): return re.sub(r"([\\`*_\[\]|~$])", r"\\\1", t).replace("&", "&amp;").replace("‹", "&lt;").replace("›", "&gt;")


def show(t, keep):
    """번역문 → 마크다운"""
    close = {n: c for _, c, n in TAGS}; open_ = {n: o for o, _, n in TAGS}
    links = {int(n) for n in re.findall(r"\]\{(\d+)\}", t)}
    out = []
    for part in re.split(r"(\]\{\d+\}|\{\d+\}|</?(?:b|i|h|u|s|sm|c\d+)>|!?\[(?=[^\]]*\]\{\d+\}))", t):
        if not part: continue
        m = re.fullmatch(r"(\]?)\{(\d+)\}", part)
        if m and int(m[2]) <= len(keep): out.append(m[1] + keep[int(m[2]) - 1]); continue
        m = re.fullmatch(r"<(/?)(\w+)>", part)
        if m:
            n = m[2]
            out.append("</span>" if m[1] and n[0] == "c" else keep[int(n[1:]) - 1] if n[0] == "c" else close[n] if m[1] else open_[n]); continue
        if part in ("[", "![") and links: out.append(part); continue
        out.append(esc(part))
    s = "".join(out)
    return s


def plain(x):
    """요약용: 간단한 수식을 글자로"""
    return re.sub(r"[{}$]|\\(?:underline|mathbf|mathrm|text|vec|hat|bar|mathcal|mathbb)\b\s*", "", x).replace("\\", "") if x.startswith(("$", "\\$")) else ""


def units(md):
    """글 → [(줄 번호, 앞부분, 글, 자리표, 뒷부분)]"""
    _, fm, body = md.split("---\n", 2)
    lines, res, code, math = body.split("\n"), [], False, False
    for i, l in enumerate(lines):
        if re.match(r"(```|~~~)", l.strip()): code = not code; continue
        if code: continue
        if l.strip() == "$$": math = not math; continue
        if math or not KO.search(l): continue
        pre, core, post = re.match(r"^(\s*(?:> ?)*(?:#{1,6} |- |\d+\. |\d+\\\. |\\- |\| )?)(.*?)(\s*)$", l, re.S).groups()
        img = re.match(r"^!\[(.*?)\]\((.*)$", core)
        if img: res.append((i, pre + "![", img[1], None, "](" + img[2] + post)); continue
        cap = re.fullmatch(r"_(.*)_", core)
        if cap and i and lines[i - 1].startswith("!["): pre, core, post = pre + "_", cap[1], "_" + post
        t, keep = hide(core)
        if KO.search(t): res.append((i, pre, t, keep, post))
    return fm, lines, res


def posts():
    for f in sorted((ROOT / "_posts").glob("*.md")): yield f.stem, f.read_text("utf-8")


def field(fm, k):
    """글 맨 위의 값. 따옴표 없이 적은 제목과 목록도 읽습니다."""
    m = re.search(rf"^{k}:[ \t]*(.*)$", fm, re.M); v = m[1].strip() if m else ""
    try: return json.loads(v)
    except ValueError: pass
    if k in ("categories", "tags"): return [x.strip().strip("\"'") for x in v.strip("[]").split(",") if x.strip()]
    return v.strip("\"'")


def source(md):
    """글 → {번호: 문장}. T는 제목."""
    fm, _, us = units(md); seen, d = set(), {"T": field(fm, "title")}
    for i, _, t, _, _ in us:
        if t not in seen: seen.add(t); d[str(i)] = t
    return d


def state(name, md):
    """(번역할 문장들, 언어별로 빠진 번호) — 원문이 바뀐 줄은 새 문장이라 자동으로 빠진 것으로 잡힘"""
    now = source(md); p = T / "src" / (name + ".txt"); old = load(p) if p.exists() else {}
    back = {v: k for k, v in old.items()}; miss = {}
    for l in LANGS:
        q = T / l / (name + ".txt"); tr = load(q) if q.exists() else {}
        miss[l] = [k for k, v in now.items() if back.get(v) not in tr]
    return now, old, miss


def status():
    n = 0
    for name, md in posts():
        now, _, miss = state(name, md)
        bad = {l: len(m) for l, m in miss.items() if m}
        if bad: n += 1; print(name, "|", ", ".join(f"{l} {c}/{len(now)}줄" for l, c in bad.items()))
    covers = json.loads((ROOT / "_data" / "covers.json").read_text("utf-8"))
    for name, md in posts():
        slug = re.search(r'^slug: "?(.*?)"?$', md, re.M); slug = slug[1] if slug else name[11:]
        lack = [l for l in ("ko", *LANGS) if not covers.get(slug, {}).get(l, {}).get("hook")]
        if lack: print(name, "| 첫 화면 표지 문구 없음:", ", ".join(lack))
    print(f"번역할 글 {n}개")


def extract():
    (T / "src").mkdir(parents=True, exist_ok=True)
    for name, md in posts():
        now, old, miss = state(name, md)
        if not any(miss.values()) and now == old: continue
        back = {v: k for k, v in old.items()}
        for l in LANGS:
            q = T / l / (name + ".txt")
            if q.exists():
                tr = load(q); q.write_text("".join(f"{k}|{tr[back[v]]}\n" for k, v in now.items() if back.get(v) in tr), "utf-8")
        (T / "src" / (name + ".txt")).write_text("".join(f"{k}|{v}\n" for k, v in now.items()), "utf-8")
        if any(miss.values()): print(name, {l: m for l, m in miss.items() if m} if old else "새 글")


def load(p):
    d = {}
    for l in p.read_text("utf-8").split("\n"):
        k, s, v = l.partition("|")
        if s: d[k.strip()] = v.strip()
    return d


def build():
    data = json.loads((ROOT / "_data" / "i18n.json").read_text("utf-8")); names = data["names"]; bad = 0
    for lang, loc in LANGS.items():
        out = ROOT / ("_" + lang); out.mkdir(exist_ok=True)
        for f in out.glob("*.md"): f.unlink()
        made = 0
        for name, md in posts():
            p, q = T / lang / (name + ".txt"), T / "src" / (name + ".txt")
            if not p.exists() or not q.exists(): continue
            tr = load(p); back = {v: k for k, v in load(q).items()}; fm, lines, us = units(md); first = []
            title = tr.get(back.get(field(fm, "title"), ""))
            if not title: print(f"[{lang}] {name}: 제목 번역 없음"); bad += 1; continue
            for i, pre, t, keep, post in us:
                k = back.get(t); v = tr.get(k)
                if v is None: print(f"[{lang}] {name} {i}: 번역 없음: {t[:40]}"); bad += 1; continue
                want, got = sorted(re.findall(r"\{\d+\}|</?\w+>", t)), sorted(re.findall(r"\{\d+\}|</?\w+>", v))
                if keep is not None and want != got: print(f"[{lang}] {name} {k}: 자리표가 다름 {want} / {got}"); bad += 1
                if KO.search(v): print(f"[{lang}] {name} {k}: 한글이 남음: {v[:60]}")
                body = re.sub(r"[\[\]|$\\*_`<>]+", " ", v).strip() if keep is None else show(v, keep)
                if pre.endswith("_") and post.startswith("_") and re.search(r"[<$]", body): pre, post = pre[:-1] + "<em>", "</em>" + post[1:]
                if not pre.strip():
                    body = re.sub(r"^(\d+)([.)])(?=\s|$)", r"\1\\\2", body); body = re.sub(r"^([-+#:])(?=[\s#:-]|$)", r"\\\1", body)
                if pre.strip() == "|": body = body.replace("\\|", "|")  # 표의 칸 구분은 그대로
                lines[i] = pre + body + post
                if len(" ".join(first)) < 90 and keep is not None and not re.search(r"[#!|]", pre): first.append(re.sub(r"</?\w+>", "", re.sub(r"\]?\{(\d+)\}", lambda m: plain(keep[int(m[1]) - 1]) if m[0][0] != "]" else "", v)).replace("[", ""))
            slug = field(fm, "slug") or name[11:]; ex = "".join(x + (" " if lang == "en" else "") for x in first).strip()[:220]
            made += 1; named = {}
            for key in ("categories", "tags"):
                for n in field(fm, key):
                    if KO.search(n) and n not in names: print(f"[{lang}] {name}: _data/i18n.json 의 names 에 없는 이름: {n}"); bad += 1
                named[key] = list(dict.fromkeys(names.get(n, {}).get(lang, n) for n in field(fm, key)))
            date = re.search(r"^date: (.*)$", fm, re.M)[1]
            math = False
            for i, l in enumerate(lines):  # 수식 안에 든 한글만 따로 바꿈
                if l.strip() == "$$": math = not math
                elif math and KO.search(l):
                    for k, v in data["in_formulas"].items(): l = l.replace(k, v[lang])
                    lines[i] = l
                    if KO.search(l): print(f"[{lang}] {name} {i}: 수식 안에 한글이 남음 (_data/i18n.json 의 in_formulas 에 추가): {l[:60]}"); bad += 1
            body = "\n".join(lines).replace("](/blog/posts/", f"](/blog/{lang}/posts/")
            (out / (name + ".md")).write_text("\n".join(["---", "title: " + json.dumps(title, ensure_ascii=False), "date: " + date, "slug: " + json.dumps(slug, ensure_ascii=False),
                "lang: " + loc, "categories: " + json.dumps(named["categories"], ensure_ascii=False), "tags: " + json.dumps(named["tags"], ensure_ascii=False),
                "excerpt: " + json.dumps(ex, ensure_ascii=False), "---", ""]) + body, "utf-8")
        print(lang, made, "편")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    {"status": status, "extract": extract, "build": build}.get(sys.argv[1] if len(sys.argv) > 1 else "", lambda: print(__doc__))()
