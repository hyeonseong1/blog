#!/usr/bin/env python3
"""티스토리 백업(zip 또는 푼 폴더)을 이 블로그의 글로 바꿉니다.

사용법:  python3 -I tools/tistory_to_jekyll.py 백업.zip --site .
필요한 것: beautifulsoup4, lxml, (있으면) pillow
결과:     _posts/*.md, assets/img/posts/<번호>/, assets/files/<번호>/, tools/report.md
"""
import argparse, collections, html, json, pathlib, re, shutil, sys, tempfile, unicodedata, urllib.parse, zipfile
from bs4 import BeautifulSoup, NavigableString, Tag, Comment
try:
    from PIL import Image
except ImportError:
    Image = None

HOSTS = ("ofrl.tistory.com",)
MATH = re.compile(
    r"(?P<d1>\$\$(?P<t1>.+?)\$\$)|(?P<d2>\\\[(?P<t2>.+?)\\\])|(?P<i2>\\\((?P<t4>.+?)\\\))"
    r"|(?P<env>\\begin\{(?P<n>align|equation|gather)(?P<s>\*?)\}.+?\\end\{(?P=n)(?P=s)\})"
    r"|(?P<i1>(?<![\\$])\$(?!\$)(?P<t3>[^$]+?)(?<!\\)\$(?!\$))", re.S)
MARKS = {"b": "b", "strong": "b", "i": "i", "em": "i", "s": "s", "del": "s", "strike": "s",
         "u": "u", "sup": "sup", "sub": "sub", "code": "code", "mark": "hl"}
# 원문에서 빠진 글자를 바로잡는 곳: (원문, 고친 글)
FIXES = [("눌러주세요. ?", "눌러주세요. 🌠"), (r"$\vec{v_2}는 서로 수직하므로", r"$\vec{v_2}$는 서로 수직하므로")]
PLAIN_COLORS = {"#000000", "#000", "#333333", "#333", "#222222", "#111111", "black", "inherit", "initial", "windowtext", "#ffffff"}


def nfc(s): return unicodedata.normalize("NFC", s or "")
def key(s): return re.sub(r"[\W_]+", "", nfc(s)).lower()


def esc(t):
    t = re.sub(r"([\\`*_\[\]|~])", r"\\\1", t)
    t = t.replace("&", "&amp;") if re.search(r"&#?\w+;", t) else t
    t = t.replace("<", "&lt;").replace(">", "&gt;")
    return t.replace("$", r"\$").replace("{:", r"\{:").replace("{%", r"\{%")


def esc_start(line):
    """줄 처음의 1.  -  #  : 등이 목록이나 제목으로 바뀌지 않게 합니다."""
    line = re.sub(r"^(\s*\d+)([.)])(?=\s|$)", r"\1\\\2", line)
    line = re.sub(r"^(\s*)([-+#:])(?=[\s#:-]|$)", r"\1\\\2", line)
    return line


class Post:
    def __init__(self, conv, pid, src_dir):
        self.c, self.pid, self.dir = conv, pid, src_dir
        self.math = self.images = self.files = 0
        self.h3, self.site = False, conv.site
        self.warn, self.unknown, self.blocks = [], collections.Counter(), []

    # ---------- 글자 단위 ----------
    def runs(self, node, marks=()):
        out = []
        for c in node.children:
            if isinstance(c, Comment): continue
            if isinstance(c, NavigableString):
                t = re.sub(r"[ \t\r\n\u00a0]+", " ", str(c).replace("\u200b", "").replace("\ufeff", ""))
                if t: out.append((t, marks))
                continue
            n = c.name
            if n == "br": out.append(("\n", marks)); continue
            if n in ("script", "style"): continue
            if n == "img": out.append((None, self.image(c))); continue
            m = list(marks)
            if n in MARKS and MARKS[n] not in m: m.append(MARKS[n])
            if n == "a" and c.get("href"): m.append(("a", self.link(c["href"])))
            st = dict((k.strip().lower(), v.strip().lower()) for k, _, v in
                      (x.partition(":") for x in (c.get("style") or "").split(";")) if v)
            if st.get("font-weight") in ("bold", "700", "800") and "b" not in m: m.append("b")
            if st.get("font-style") == "italic" and "i" not in m: m.append("i")
            if "line-through" in st.get("text-decoration", "") and "s" not in m: m.append("s")
            if "underline" in st.get("text-decoration", "") and "u" not in m and n != "a": m.append("u")
            bg = st.get("background-color", "")
            if bg and bg not in ("transparent", "#ffffff", "white", "initial", "inherit") and "hl" not in m: m.append("hl")
            col = st.get("color", c.get("color", "") if n == "font" else "")
            if re.fullmatch(r"#[0-9a-f]{3,8}|[a-z]+|rgb\([\d, ]+\)", col) and col not in PLAIN_COLORS: m.append(("color", col))
            if n not in MARKS and n not in ("a", "span", "font", "p", "div", "label", "small", "big"): self.unknown[n] += 1
            out += self.runs(c, tuple(m))
        return out

    def tex(self, t, inline):
        self.math += 1
        t = nfc(t).strip()
        if inline:
            t = re.sub(r"\s*\n\s*", " ", t)
            if "\\begin" not in t:
                t = t.replace("\\|", "\\Vert ")
                t = re.sub(r"(?<!\\)\|", r"\\vert ", t)
        return t

    def inline(self, runs):
        """글 조각 → [('text', 문장) | ('display', 수식)]. 수식은 서식과 상관없이 원문 그대로 둡니다."""
        plain, meta = "", []
        objs = {}
        for t, m in runs:
            if t is None:
                t = "\ufffc"; objs[len(plain)] = m; m = ()
            plain += t; meta += [m] * len(t)
        pieces, pos, cur = [], 0, []

        def emit(a, b):
            i = a
            while i < b:
                j = i
                while j < b and meta[j] == meta[i] and plain[j] != "\ufffc": j += 1
                if j == i:
                    cur.append(("raw", objs.get(i, ""), ())); i += 1; continue
                cur.append(("t", plain[i:j], meta[i])); i = j

        def flush():
            s = self.join(cur); cur.clear()
            if s.strip(): pieces.append(("text", s))

        for m in MATH.finditer(plain):
            inside = {x for x in meta[m.start():m.end()] if "code" in x}
            if inside: continue
            emit(pos, m.start()); pos = m.end()
            disp = m.group("t1") or m.group("t2") or (m.group("env") if m.group("env") else None)
            if disp is not None:
                flush(); pieces.append(("display", self.tex(disp, False)))
            else:
                mk = tuple(x for x in meta[m.start()] if x in ("b", "i", "hl") or isinstance(x, tuple) and x[0] == "a")
                cur.append(("raw", "$$" + self.tex(m.group("t3") or m.group("t4"), True) + "$$", mk))
        emit(pos, len(plain)); flush()
        rest = MATH.sub("", plain)
        if "$" in rest.replace("\\$", ""): self.warn.append("짝이 안 맞는 $: " + rest.strip()[:60])
        return pieces

    def join(self, parts):
        out, i = "", 0
        while i < len(parts):
            marks = parts[i][2]; buf = ""
            j = i
            while j < len(parts) and parts[j][2] == marks:
                kind, t, _ = parts[j]
                buf += t if kind == "raw" else (t if "code" in marks else esc(t)); j += 1
            out += self.wrap(buf, marks); i = j
        out = re.sub(r" *\n *", "\n", out)
        return out.strip(" \n") if out.strip() else ""

    def wrap(self, t, marks):
        if not t.strip() or not marks: return t
        if "\n" in t: return "\n".join(self.wrap(x, marks) for x in t.split("\n"))
        lead, body, tail = re.match(r"(\s*)(.*?)(\s*)$", t, re.S).groups()
        link = None
        for m in marks:
            if isinstance(m, tuple) and m[0] == "a": link = m[1]
        if "code" in marks:
            body = "`" + body + "`"
        else:
            # 한글 조사가 바로 붙어도 깨지지 않도록 HTML 태그로 표시
            for m, tag in (("b", "strong"), ("i", "em"), ("s", "del"), ("u", "span class=\"ul\""), ("sup", "sup"), ("sub", "sub"), ("hl", "span class=\"hl\"")):
                if m in marks: body = f"<{tag}>{body}</{tag.split()[0]}>"
            for m in marks:
                if isinstance(m, tuple) and m[0] == "color": body = f'<span style="color:{m[1]}">{body}</span>'
        if link: body = f"[{body}]({link})"
        return lead + body + tail

    # ---------- 링크, 이미지, 첨부 ----------
    def link(self, href):
        href = href.strip()
        u = urllib.parse.urlsplit(href)
        if u.netloc in HOSTS or (not u.netloc and href.startswith("/")):
            p = urllib.parse.unquote(u.path).strip("/")
            slug = self.c.by_id.get(p.removeprefix("m/")) or (nfc(p.split("entry/", 1)[1]) if "entry/" in p else None)
            if slug in self.c.slugs: return self.c.base + "/posts/" + urllib.parse.quote(self.c.final(slug)) + "/"
            self.warn.append("옛 블로그로 가는 링크: " + href)
        return href.replace(" ", "%20").replace("(", "%28").replace(")", "%29")

    def local(self, src):
        """백업 안의 실제 파일. 백업 폴더 밖은 가리키지 못합니다."""
        if not src or re.match(r"[a-z]+://|//|data:", src): return None
        f = (self.dir / urllib.parse.unquote(src.split("?")[0])).resolve()
        for cand in (f, self.dir / "img" / f.name, self.dir / "file" / f.name):
            cand = cand.resolve()
            if cand.is_file() and cand.is_relative_to(self.c.root): return cand
        return None

    def copy(self, f, kind, n):
        name = re.sub(r"[^\w.\-]+", "-", nfc(f.name)).strip("-.") or "file"
        if kind == "img": name = f"{n:02d}{f.suffix.lower()}"
        d = self.site / "assets" / ("img/posts" if kind == "img" else "files") / self.pid
        d.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(f, d / name)
        return f"/assets/{'img/posts' if kind == 'img' else 'files'}/{self.pid}/{urllib.parse.quote(name)}", d / name

    def image(self, img, caption=""):
        src = img.get("src") or img.get("data-url") or ""
        f = self.local(src)
        self.images += 1
        size = ""
        if f:
            url, dst = self.copy(f, "img", self.images)
            w, h = img.get("width", ""), img.get("height", "")
            if not (w.isdigit() and h.isdigit()) and Image and dst.suffix != ".svg":
                try:
                    with Image.open(dst) as im: w, h = map(str, im.size)
                except Exception: self.warn.append(f"열 수 없는 이미지: {f.name}")
            if w.isdigit() and h.isdigit(): size = f'{{: width="{w}" height="{h}" }}'
        else:
            url = src; self.warn.append("백업에 없는 이미지: " + (src[:80] or "(주소 없음)"))
        alt = re.sub(r"[\[\]|\n$\\*_`<>]+", " ", img.get("alt") or caption or "").strip()
        return f"![{alt}]({url}){size}"

    # ---------- 문단, 그림, 표 등 블록 단위 ----------
    def para(self, node, prefix=""):
        out = []
        for kind, t in self.inline(self.runs(node)):
            if kind == "display": out.append("$$\n" + t + "\n$$")
            else:
                lines = [esc_start(x) for x in t.split("\n")]
                t = "  \n".join(lines)
                out.append(t)
        return out

    def figure(self, f):
        cls = " ".join(f.get("class") or []); typ = f.get("data-ke-type", "")
        cap = f.find("figcaption")
        capmd = ""
        if cap:
            capmd = " ".join(t for k, t in self.inline(self.runs(cap)) if k == "text").replace("\n", " ").strip()
            captxt = cap.get_text(" ", strip=True); cap.extract()
        else: captxt = ""
        if typ == "opengraph" or f.get("data-og-url") or (f.get("id") or "").startswith("og_"):
            a = f.find("a"); href = f.get("data-og-source-url") or f.get("data-og-url") or (a and a.get("href")) or ""
            t = f.get("data-og-title") or (f.select_one(".og-title") or f).get_text(" ", strip=True)
            d = f.get("data-og-description") or ""
            host = f.get("data-og-host") or urllib.parse.urlsplit(href).netloc
            if "Verifying your browser" in t:  # 봇 확인 화면이 저장된 쓸모없는 미리보기
                if any(href in b for b in self.blocks[-2:]): return []
                t, d = href, ""
            t, d = esc(" ".join(t.split())), esc(" ".join(d.split())[:120])
            return [f"[<strong>{t}</strong>{'<small>' + d + '</small>' if d else ''}<small>{esc(host)}</small>]({self.link(href)}){{: .link-card }}"]
        if "fileblock" in cls:
            a = f.find("a"); href = a.get("href", "") if a else ""
            name = (f.select_one(".name") or f.select_one(".filename") or a or f).get_text(" ", strip=True)
            size = f.select_one(".size"); size = size.get_text(strip=True) if size else ""
            loc = self.local(href); self.files += 1
            if loc: href = self.c.base + self.copy(loc, "file", 0)[0]
            else: self.warn.append("백업에 없는 첨부 파일: " + name)
            return [f"[{esc(name)}{' (' + size + ')' if size else ''}]({href}){{: .file-card }}"]
        fr = f.find("iframe")
        if fr or typ == "video":
            src = (fr or f).get("src") or f.get("data-video-url") or ""
            src = "https:" + src if src.startswith("//") else src
            if not src.startswith("https://"): self.warn.append("확인할 동영상: " + src); return []
            return [f'<iframe src="{html.escape(src)}" loading="lazy" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0"></iframe>']
        imgs = f.find_all("img")
        if imgs:
            ms = [self.image(i, captxt) for i in imgs]
            return ["\n".join(ms) + (f"\n_{capmd}_" if capmd and "<" not in capmd and "$$" not in capmd
                                     else f"\n<em>{capmd}</em>" if capmd else "")]
        if f.find("table"): return self.table(f.find("table"))
        self.unknown["figure." + (cls or typ or "?")] += 1
        return self.kids(f)

    def table(self, t):
        rows = [[c for c in r.find_all(["td", "th"], recursive=False)] for r in t.find_all("tr")]
        if not rows: return []
        simple = all(not c.get("colspan") and not c.get("rowspan") and not c.find(["img", "table", "pre", "ul", "ol"]) for r in rows for c in r)
        cells = [["<br>".join(x if k == "text" else "$$" + re.sub(r"\s+", " ", x) + "$$" for k, x in self.inline(self.runs(c))).replace("\n", "<br>") for c in r] for r in rows]
        if simple and len({len(r) for r in cells}) == 1:
            line = lambda r: "| " + " | ".join(x or " " for x in r) + " |"
            return ["\n".join([line(cells[0]), "|" + " --- |" * len(cells[0])] + [line(r) for r in cells[1:]])]
        body = ""
        for r, cs in zip(rows, cells):
            body += "<tr>" + "".join("<{0}{1}>{2}</{0}>".format(c.name, "".join(f' {k}="{c[k]}"' for k in ("colspan", "rowspan") if c.get(k)),
                                     re.sub(r"\$\$(.+?)\$\$", r"\\\\(\1\\\\)", x)) for c, x in zip(r, cs)) + "</tr>\n"
        self.warn.append("합친 칸이 있는 표 확인")
        return ["<table markdown=\"span\">\n" + body + "</table>"]

    def lst(self, l, depth=0):
        out, n = [], int(l.get("start") or 1)
        for li in l.find_all("li", recursive=False):
            subs = [x.extract() for x in li.find_all(["ul", "ol"], recursive=False)]
            mark = f"{n}. " if l.name == "ol" else "- "; n += 1
            pad = " " * len(mark)
            blocks = self.para(li) or [""]
            first = blocks[0].replace("\n", "\n" + pad)
            if re.fullmatch(r"\$\$(?!\n)(?:(?!\$\$).)+\$\$", first, re.S): first = "\\" + first
            s = mark + first
            for b in blocks[1:]: s += "\n\n" + pad + b.replace("\n", "\n" + pad)
            for sub in subs: s += "\n" + "\n".join(pad + x for x in self.lst(sub)[0].split("\n"))
            out.append(s)
        for sub in l.find_all(["ul", "ol"], recursive=False):
            out.append("\n".join("  " + x for x in self.lst(sub)[0].split("\n")))
        return ["\n".join(out)]

    def kids(self, node):
        """연달아 쓴 <p>는 원래 블로그처럼 줄바꿈으로 잇고, 빈 <p>에서 문단을 나눕니다."""
        out, group = [], []

        def close():
            if group:
                t = "  \n".join(group); group.clear()
                if re.fullmatch(r"\$\$(?:(?!\$\$).)+\$\$", t, re.S): t = "\\" + t   # 글줄 안 수식이 별도 줄 수식이 되지 않게
                out.append(t)
            self.blocks = out

        def add(el):
            ps = self.para(el)
            if not ps: close(); return
            for p in ps:
                if p.startswith("$$\n"): close(); out.append(p)
                else: group.append(p)

        loose = None  # <p> 없이 바로 놓인 글자와 <br>을 한 문단으로 모음
        for c in list(node.children) + [None]:
            if isinstance(c, Comment): continue
            inl = isinstance(c, NavigableString) or c is not None and (
                c.name == "br" or c.name in ("span", "b", "strong", "a", "em", "i", "u", "s", "del", "font", "code", "sub", "sup", "mark", "img")
                and not c.find(["figure", "table", "pre", "p", "div"]))
            if inl:
                if loose is None: loose = BeautifulSoup("<p></p>", "lxml").p
                loose.append(c.extract()); continue
            if loose is not None:
                if loose.get_text(strip=True) or loose.find("img"): add(loose)
                loose = None
            if c is None: break
            n = c.name
            if n in ("p", "span", "b", "strong", "a", "em", "i", "u", "s", "del", "font"):
                if c.find(["figure", "table", "pre", "p", "div"]): close(); out += self.kids(c)
                else: add(c)
                continue
            close()
            if re.fullmatch(r"h[1-6]", n):
                t = " ".join(x if k == "text" else "$$" + re.sub(r"\s+", " ", x) + "$$" for k, x in self.inline(self.runs(c))).replace("\n", " ")
                t = re.sub(r"</?strong>", "", t)
                lv = max(2, int(n[1]))
                if lv == 4 and not self.h3: lv = 3   # 제목1 다음에 제목3을 쓴 글: 목차에 나오도록 한 단계 올림
                if t: out.append("#" * lv + " " + t)
            elif n == "figure": self.blocks = out; out += self.figure(c)
            elif n in ("ul", "ol"): out += self.lst(c)
            elif n == "table": out += self.table(c)
            elif n == "hr": out.append("---")
            elif n == "pre":
                lang = c.get("data-ke-language") or next((x for x in c.get("class") or [] if x not in ("hljs", "codeblock")), "") or "text"
                lang = {"angelscript": "python", "routeros": "text"}.get(lang, lang)   # 티스토리가 잘못 짐작한 언어
                code = c.get_text().strip("\n"); fence = "```" if "```" not in code else "~~~~"
                out.append(f"{fence}{re.sub(r'[^a-z0-9+#-]', '', lang.lower())}\n{code}\n{fence}")
            elif n == "blockquote":
                out.append("\n".join("> " + x if x else ">" for x in "\n\n".join(self.kids(c)).split("\n")))
            elif c.get("data-ke-type") == "moreLess":
                inner = c.select_one(".moreless-content") or c
                out.append(f'<details markdown="1"><summary>{html.escape(c.get("data-text-more") or "더보기")}</summary>\n\n' + "\n\n".join(self.kids(inner)) + "\n\n</details>")
            elif n in ("script", "style", "ins"): pass
            elif n in ("div", "section", "article", "center"): out += self.kids(c)
            else: self.unknown[n] += 1; out += self.kids(c)
        close()
        return out


class Converter:
    def __init__(self, root, site):
        self.root, self.site = root.resolve(), site.resolve()
        self.index = json.loads((pathlib.Path(__file__).parent / "posts_index.json").read_text("utf-8"))
        self.by_title = {key(t): (d, c, nfc(s)) for d, c, t, s in self.index}
        m = re.search(r'^baseurl:\s*"?([^"\s#]*)', (self.site / "_config.yml").read_text("utf-8"), re.M)
        self.base = m.group(1).rstrip("/") if m else ""
        self.slugs, self.by_id = set(), {}

    @staticmethod
    def final(slug): return re.sub(r"[^\w]+", "-", slug).strip("-")

    def text(self, soup, *sel):
        for s in sel:
            e = soup.select_one(s)
            if e and e.get_text(strip=True): return nfc(e.get_text(" ", strip=True))
        return ""

    def run(self):
        files = sorted(p for p in self.root.rglob("*.html") if "__MACOSX" not in p.parts)
        docs = []
        for f in files:
            raw = f.read_bytes().decode("utf-8", "replace")
            for a, b in FIXES: raw = raw.replace(a, b)
            soup = BeautifulSoup(raw, "lxml")
            body = next((soup.select_one(s) for s in (".contents_style", ".tt_article_useless_p_margin", ".article-view", ".area-view .article", "article", ".area-view") if soup.select_one(s)), None)
            if body is None: print("본문을 찾지 못함:", f); continue
            m = re.match(r"(\d+)", f.stem) or re.match(r"(\d+)", f.parent.name)
            pid = m.group(1) if m else str(len(docs) + 1)
            title = self.text(soup, ".title-article", ".title_post", "h2.title", "title", "h1") or re.sub(r"^\d+-", "", nfc(f.stem))
            known = self.by_title.get(key(title))
            slug = known[2] if known else self.final(nfc(title))
            if known: self.slugs.add(slug)   # 공개 글만 링크 대상
            self.by_id[pid] = slug
            docs.append((f, soup, body, pid, title, known, slug))
        report, seen = [], set()
        for f, soup, body, pid, title, known, slug in docs:
            p = Post(self, pid, f.parent)
            if not known: p.site = self.site.parent / (self.site.name + "_hidden")   # 공개 저장소에 섞이지 않게 따로 둠
            cat = self.text(soup, ".category", ".box-info .category") or (known[1] if known else "")
            cat = [x.strip() for x in cat.split("/") if x.strip() and x.strip() != "카테고리 없음"][:2]
            d = re.search(r"(\d{4})\D+(\d{1,2})\D+(\d{1,2})(?:\D+(\d{1,2}):(\d{2})(?::(\d{2}))?)?", self.text(soup, ".date", "time", ".box-info"))
            if d: date = "{:04d}-{:02d}-{:02d} {:02d}:{:02d}:{:02d} +0900".format(*[int(x or 0) for x in d.groups()])
            elif known: date = known[0] + " 00:00:00 +0900"; p.warn.append("백업에 시각이 없어 날짜만 씀")
            else: date = None; p.warn.append("날짜를 찾지 못함")
            if known and date and date[:10] != known[0]: p.warn.append(f"날짜가 블로그 목록({known[0]})과 다름")
            tags = [nfc(x.strip().lstrip("#")) for e in soup.select(".tags, .tag_content, .area-tag, .tagTrail")
                    for x in re.split(r"[,\n#]", e.get_text("\n")) if x.strip(" #")]
            for e in soup.select(".tags, .tag_content, .area-tag, .another_category, .container_postbtn"): e.extract()
            p.h3 = bool(body.find(["h1", "h3"]))
            md = "\n\n".join(b for b in p.kids(body) if b.strip()) + "\n"
            first = next((b for b in re.split(r"\n\n", md) if re.match(r"[^#!\[$<>|`{-]", b) and len(b) > 15), title)
            ex = re.sub(r"\$\$|\\(?=[\\`*_\[\]|~$.#+:)-])", "", re.sub(r"<[^>]+>|\[([^\]]*)\]\([^)]*\)", r"\1", first))
            ex = re.sub(r"\\(?:underline|mathbf|mathrm|text|vec|hat|bar|tilde|mathcal|mathbb)\s*", "", ex)
            ex = html.unescape(re.sub(r"[{}]", "", " ".join(ex.split())))[:160]
            vis = self.text(soup, ".visibility", ".state")
            private = bool(re.search(r"비공개|보호|private", vis, re.I))
            fm = ["---", f"title: {json.dumps(title, ensure_ascii=False)}", f"date: {date}", f"slug: {json.dumps(self.final(slug), ensure_ascii=False)}",
                  f"categories: {json.dumps(cat, ensure_ascii=False)}", f"tags: {json.dumps(list(dict.fromkeys(tags)), ensure_ascii=False)}",
                  f"excerpt: {json.dumps(ex, ensure_ascii=False)}"] + (["published: false"] if private or not known else []) + ["---", "", ""]
            if private: p.warn.append("비공개 글이라 공개하지 않음")
            elif not known: p.warn.append("공개 목록에 없던 글이라 따로 둠(공개하지 않음)")
            out = p.site / "_posts" / f"{(date or '1970-01-01')[:10]}-{self.final(slug)}.md"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text("\n".join(fm) + md, "utf-8")
            seen.add(slug)
            report.append((date, title, p))
        missing = [t for d, c, t, s in self.index if nfc(s) not in seen]
        L = [f"# 변환 보고서", "", f"- 변환한 글: {len(report)}개 / 블로그 목록 {len(self.index)}개", f"- 백업에 없던 글: {', '.join(missing) or '없음'}", "",
             "| 날짜 | 글 | 수식 | 이미지 | 첨부 | 확인할 것 |", "| --- | --- | --- | --- | --- | --- |"]
        for date, t, p in sorted(report, key=lambda r: r[0] or ""):
            w = p.warn + [f"처음 보는 요소 {k}×{v}" for k, v in p.unknown.items()]
            L.append(f"| {(date or '?')[:10]} | {t.replace('|', '/')} | {p.math} | {p.images} | {p.files} | {'<br>'.join(x.replace('|', '/') for x in w) or '-'} |")
        (self.site / "tools" / "report.md").write_text("\n".join(L) + "\n", "utf-8")
        print("\n".join(L))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("backup"); ap.add_argument("--site", default="."); a = ap.parse_args()
    src, tmp = pathlib.Path(a.backup), None
    if not src.exists(): sys.exit(f"백업을 찾을 수 없습니다: {src}")
    if src.is_file():
        tmp = tempfile.TemporaryDirectory(); root = pathlib.Path(tmp.name)
        with zipfile.ZipFile(src) as z:
            for i in z.infolist():
                n = i.filename
                if not i.flag_bits & 0x800:
                    for enc in ("utf-8", "cp949"):
                        try: n = i.filename.encode("cp437").decode(enc); break
                        except (UnicodeDecodeError, UnicodeEncodeError): pass
                dst = (root / n).resolve()
                if i.is_dir() or not dst.is_relative_to(root.resolve()): continue
                dst.parent.mkdir(parents=True, exist_ok=True)
                with z.open(i) as r, open(dst, "wb") as w: shutil.copyfileobj(r, w)
        src = root
    Converter(src, pathlib.Path(a.site)).run()


if __name__ == "__main__":
    main()
