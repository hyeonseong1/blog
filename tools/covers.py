#!/usr/bin/env python3
"""첫 화면 카드의 표지 그림을 그립니다: python3 -I tools/covers.py

결과는 assets/img/covers/<이름>.svg (640x440). 위쪽 200은 문구 자리라 비워 둡니다.
새 표지는 아래처럼 함수를 하나 더하고 _data/covers.json 에 이름과 문구를 적으면 됩니다.
"""
import math, random
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets/img/covers"
W, H = 640, 440
CREAM, YEL, CORAL, SKY, MINT, INK = "#FFF4DC", "#FFCF33", "#FF7B5A", "#8FD3FF", "#8DEBC0", "#15131F"
# 카테고리마다 바탕색 둘: (바탕, 뒤쪽 큰 원)
BG = {
    "paper": [("#3A2FB5", "#4A3ED0"), ("#5A249E", "#6C30B8"), ("#1F47B8", "#2C58D2")],
    "algebra": [("#0B5F63", "#0F7377"), ("#0E4D73", "#135F8C"), ("#1C6B4A", "#237F59")],
    "prob": [("#B93A22", "#CC4A30"), ("#A82F52", "#BD3D63"), ("#A64B0B", "#BC5B17")],
    "odd": [("#17171F", "#24242F"), ("#1D1B2E", "#2A2742")],
}
covers = {}


def f(v): return f"{v:.1f}".rstrip("0").rstrip(".")
def line(x1, y1, x2, y2, c=CREAM, w=7, **k): return f'<path d="M{f(x1)} {f(y1)}L{f(x2)} {f(y2)}" stroke="{c}" stroke-width="{w}"{at(k)}/>'
def at(k): return "".join(f' {a.replace("_", "-")}="{v}"' for a, v in k.items())
def circ(x, y, r, c=CREAM, **k): return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{c}"{at(k)}/>'
def ell(x, y, rx, ry, c="none", **k): return f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(rx)}" ry="{f(ry)}" fill="{c}"{at(k)}/>'
def rect(x, y, w, h, c=CREAM, r=8, **k): return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{r}" fill="{c}"{at(k)}/>'
def path(d, s=CREAM, w=7, fill="none", **k): return f'<path d="{d}" stroke="{s}" stroke-width="{w}" fill="{fill}"{at(k)}/>'
def poly(p, c=CREAM, **k): return f'<path d="M{"L".join(f"{f(x)} {f(y)}" for x, y in p)}Z" fill="{c}"{at(k)}/>'
def curve(p, c=CREAM, w=7, **k): return path("M" + "L".join(f"{f(x)} {f(y)}" for x, y in p), c, w, **k)
def text(x, y, s, size=40, c=CREAM, a="middle", **k): return f'<text x="{f(x)}" y="{f(y)}" font-size="{size}" fill="{c}" text-anchor="{a}"{at(k)}>{s}</text>'
def group(body, **k): return f"<g{at(k)}>{body}</g>"


def arrow(x1, y1, x2, y2, c=CREAM, w=9, h=26, **k):
    a = math.atan2(y2 - y1, x2 - x1)
    bx, by = x2 - h * .8 * math.cos(a), y2 - h * .8 * math.sin(a)
    n = [(x2, y2), (x2 - h * math.cos(a - .45), y2 - h * math.sin(a - .45)), (x2 - h * math.cos(a + .45), y2 - h * math.sin(a + .45))]
    return group(line(x1, y1, bx, by, c, w) + poly(n, c, stroke=c, stroke_width=4), **k)


def cover(name, kind, tone=0, ring=(470, 330, 230)):
    def wrap(draw):
        bg, disc = BG[kind][tone]
        covers[name] = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
                        f'<rect width="{W}" height="{H}" fill="{bg}"/>{circ(*ring, disc)}'
                        f'<g fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Arial,Helvetica,sans-serif" font-weight="700">{draw()}</g></svg>\n')
        return draw
    return wrap


def bell(mu, s, h, base, x0, x1, n=70):
    return [(x, base - h * math.exp(-((x - mu) ** 2) / (2 * s * s))) for x in [x0 + (x1 - x0) * i / n for i in range(n + 1)]]


# ── 신기한 것 ────────────────────────────────────────────────
@cover("weights", "odd", 0, (480, 330, 220))
def _():
    R = random.Random(4); o = ""
    hot = {(1, 2): "0.97", (2, 4): "1.30", (3, 1): "0.41"}
    for r in range(4):
        for c in range(6):
            x, y = 34 + c * 97, 212 + r * 54
            on = (r, c) in hot
            o += rect(x, y, 86, 43, "#C6F432" if on else "#2E2E3B", 9)
            o += text(x + 43, y + 30, hot[(r, c)] if on else f"{R.uniform(-1, 1):.2f}", 24, "#15151C" if on else "#8A8AA0")
    o += group(poly([(0, 0), (16, -34), (112, -130), (130, -112), (34, -16)], YEL) + poly([(0, 0), (16, -34), (34, -16)], CREAM)
               + poly([(112, -130), (124, -142), (142, -124), (130, -112)], CORAL), transform="translate(452 322)")
    return o


@cover("robot", "odd", 1, (200, 340, 210))
def _():
    o = line(40, 408, 600, 408, "#4B4770", 8)
    o += rect(70, 372, 120, 36, CREAM, 10)
    o += line(130, 372, 178, 258, YEL, 30) + line(178, 258, 340, 226, YEL, 26) + line(340, 226, 382, 282, YEL, 20)
    for x, y, r in ((130, 372, 19), (178, 258, 19), (340, 226, 16)): o += circ(x, y, r, INK) + circ(x, y, r * .45, CREAM)
    o += path("M350 314V290H414V314", CREAM, 10)
    o += rect(354, 302, 56, 52, CORAL, 7)
    for i, (x, y) in enumerate(((430, 356), (486, 356), (542, 356), (458, 304), (514, 304), (486, 252))): o += rect(x, y, 52, 50, [SKY, MINT, CORAL][i % 3], 7)
    return o


# ── 논문 리뷰 ────────────────────────────────────────────────
@cover("apple", "paper", 0, (300, 330, 200))
def _():
    o = path("M300 262C262 228 196 240 190 306C185 366 226 416 262 412C282 409 288 403 300 403C312 403 318 409 338 412C374 416 415 366 410 306C404 240 338 228 300 262Z", "none", 0, CORAL)
    o += path("M300 262C298 240 304 222 322 206", CREAM, 9) + path("M312 236C330 206 366 204 384 212C374 238 342 250 312 236Z", "none", 0, MINT)
    o += ell(232, 300, 12, 26, "#FFB39E", transform="rotate(20 232 300)")
    o += path("M404 300C430 286 440 282 458 288", CREAM, 5)
    tag = poly([(0, 34), (30, 0), (168, 0), (168, 68), (30, 68)], CREAM) + circ(30, 34, 8, "#3A2FB5")
    tag += path("M64 46C92 56 128 44 142 14C146 10 152 14 150 20C142 56 98 74 62 56C56 52 58 44 64 46Z", "none", 0, "#E8A900")
    return o + group(tag, transform="translate(446 268) rotate(9)")


@cover("blocks", "paper", 2, (320, 330, 190))
def _():
    b = lambda x, y, w, h, c: rect(x, y, w, h, c, 9) + circ(x + w / 2, y + h / 2, 5, INK, opacity=.35)
    o = line(60, 420, 580, 420, "#5C80EA", 8)
    o += b(286, 196, 62, 54, YEL) + b(270, 254, 86, 74, CREAM)
    o += group(b(0, 0, 34, 62, CORAL), transform="translate(232 262) rotate(28)") + group(b(0, 0, 32, 54, CORAL), transform="translate(204 310) rotate(-30)")
    o += group(b(0, 0, 34, 62, CORAL), transform="translate(358 254) rotate(-30)") + group(b(0, 0, 32, 54, CORAL), transform="translate(396 300) rotate(-70)")
    o += group(b(0, 0, 38, 50, MINT), transform="translate(274 332) rotate(18)") + group(b(0, 0, 34, 46, MINT), transform="translate(244 372) rotate(4)")
    o += group(b(0, 0, 38, 50, MINT), transform="translate(322 334) rotate(-24)") + group(b(0, 0, 34, 50, MINT), transform="translate(354 372) rotate(-8)")
    for x, y, a, c in ((92, 372, 0, SKY), (134, 372, 0, YEL), (112, 326, 8, CORAL), (486, 372, 0, CREAM), (530, 372, 0, MINT)): o += group(rect(0, 0, 40, 40, c, 8), transform=f"translate({x} {y}) rotate({a})")
    for y in (250, 290, 330): o += line(132 - (y - 250) * .5, y, 176 - (y - 250) * .5, y, "#8FA9F5", 7)
    return o


@cover("shift", "paper", 1, (330, 330, 190))
def _():
    o = ""
    for dx, dy, op in ((-60, 22, .28), (56, -18, .28), (-30, 11, .45), (28, -9, .45)): o += rect(190 + dx, 214 + dy, 260, 190, "none", 14, stroke=CREAM, stroke_width=6, opacity=op)
    o += rect(190, 214, 260, 190, "#2A1152", 14, stroke=CREAM, stroke_width=8)
    o += line(214, 366, 426, 366, "#8D62C9", 6) + rect(278, 336, 84, 30, SKY, 7) + line(320, 338, 356, 246, YEL, 13) + circ(320, 338, 9, CREAM)
    o += circ(298, 372, 9, CREAM) + circ(342, 372, 9, CREAM)
    return o + arrow(108, 308, 50, 308, YEL, 9) + arrow(532, 308, 590, 308, YEL, 9)


@cover("tower", "paper", 0, (430, 420, 250))
def _():
    o = ""
    for i in range(3): o += rect(84, 388 - i * 28, 150, 21, SKY, 6)
    n = 27
    for i in range(n): o += rect(474 + math.sin(i / 3) * 5, 404 - i * 15.6, 124, 11, [YEL, CORAL, CREAM][i % 3] if i % 9 else MINT, 4)
    o += text(159, 316, "3", 60, SKY)
    return o + line(50, 420, 596, 420, "#6A60E0", 8)


@cover("slide", "paper", 1, (470, 350, 220))
def _():
    P = [(40, 226)]
    def y(x):
        a = 226 + 150 * (1 - math.exp(-(x - 40) / 70))
        b = 128 * math.exp(-((x - 300) ** 2) / (2 * 52 ** 2))
        d = 34 * (1 / (1 + math.exp(-(x - 420) / 30)))
        return a - b + d
    P = [(x, y(x)) for x in range(40, 606, 6)]
    o = path("M" + "L".join(f"{f(a)} {f(b)}" for a, b in P) + "L600 440L40 440Z", "none", 0, "#3F1673")
    o += curve(P, YEL, 12)
    o += circ(392, y(392) - 34, 27, CREAM) + circ(384, y(392) - 42, 5, INK) + circ(402, y(392) - 42, 5, INK) + path(f"M382 {f(y(392) - 28)}Q394 {f(y(392) - 17)} 405 {f(y(392) - 29)}", INK, 4)
    return o + arrow(440, 262, 500, 318, CORAL, 9) + line(300, 400, 300, 424, "#8D62C9", 6) + line(300, 356, 300, 378, "#8D62C9", 6)


@cover("choose", "paper", 2, (320, 320, 200))
def _():
    o = ""
    for x, c, on in ((66, CREAM, False), (342, YEL, True)):
        o += rect(x, 212, 232, 158, "#16338A", 16, stroke=c, stroke_width=9 if on else 6, opacity=1 if on else .7)
    o += path("M96 340C130 250 150 330 176 268S226 346 268 250", "#9DB4F5", 8, stroke_dasharray="2 17") + circ(96, 340, 9, "#9DB4F5")
    o += path("M372 340C420 336 440 256 542 244", MINT, 10) + circ(372, 340, 11, CREAM)
    o += path("M528 224V266L566 240Z", "none", 0, CORAL) + line(528, 222, 528, 290, CREAM, 6)
    hand = path("M0 0C-10 -18 8 -30 18 -14L46 30V-34C46 -54 72 -54 72 -34V16C82 6 96 10 97 22C108 14 120 20 120 34C132 30 140 38 139 52L134 92C130 112 118 122 98 122H66C50 122 40 114 32 100Z", INK, 7, CREAM)
    return o + group(hand, transform="translate(412 330) scale(.86)")


@cover("reading", "paper", 0, (330, 330, 200))
def _():
    o = group(rect(0, 0, 250, 250, CREAM, 12), transform="translate(196 210)")
    o += rect(222, 232, 170, 18, INK, 5)
    for i in range(3): o += rect(222, 266 + i * 16, 198 - 40 * (i == 2), 8, "#CFC6AE", 4)
    o += rect(222, 322, 94, 72, SKY, 6) + path("M232 382L256 352L276 368L304 334", INK, 6)
    for i in range(7): o += rect(330, 324 + i * 16, 92 - 22 * (i % 3 == 2), 8, "#CFC6AE", 4)
    for i in range(3): o += rect(222, 406 + i * 16, 94, 8, "#CFC6AE", 4)
    def dot(x, y, n, c): return circ(x, y, 27, c) + text(x, y + 12, n, 34, INK)
    o += path("M478 246C560 262 560 326 490 330", YEL, 7, stroke_dasharray="1 15") + path("M150 352C96 340 84 290 140 284", YEL, 7, stroke_dasharray="1 15")
    return o + dot(446, 240, "1", YEL) + dot(190, 360, "2", CORAL) + dot(184, 282, "3", MINT) + dot(460, 352, "4", SKY)


# ── 확률과 통계 ──────────────────────────────────────────────
@cover("two-bells", "prob", 0, (200, 380, 200))
def _():
    b = 404
    def P(x0, x1, s=1):
        return [(x, b - 150 * math.exp(-((x - x0) ** 2) / 1300) - 92 * math.exp(-((x - x1) ** 2) / 1900)) for x in range(x0 - 150, x1 + 130, 4)]
    o = ""
    for dx in (0, 300):
        p = [(x, y) for x, y in P(112 + dx, 218 + dx) if 24 + dx <= x <= 312 + dx]
        o += path("M" + "L".join(f"{f(x)} {f(y)}" for x, y in p) + f"L{312 + dx} {b}L{24 + dx} {b}Z", "none", 0, "#7E2110")
    o += curve(bell(156, 72, 104, b, 26, 312), YEL, 11) + curve(bell(412, 32, 178, b, 326, 610), MINT, 11)
    return o + line(24, b, 306, b, CREAM, 7) + line(330, b, 616, b, CREAM, 7)


@cover("target", "prob", 1, (330, 330, 210))
def _():
    o = ""
    for r, c in ((132, CREAM), (102, CORAL), (72, CREAM), (42, CORAL), (15, YEL)): o += circ(236, 322, r, c)
    for x, y in ((372, 254), (388, 268), (366, 276), (384, 246), (398, 254)):
        o += line(x, y, x + 74, y - 34, INK, 6) + poly([(x + 66, y - 42), (x + 92, y - 48), (x + 76, y - 24)], SKY) + circ(x, y, 7, INK)
    return o


@cover("four-pins", "prob", 2, (330, 420, 230))
def _():
    R = random.Random(11); o = line(40, 396, 600, 396, CREAM, 8)
    xs = [70, 118, 156, 188, 214, 236, 262, 284, 300, 322, 338, 352, 372, 394, 420, 446, 470, 506, 548, 580]
    for x in xs: o += circ(x, 396 - 0, 11, "#F9B56B", stroke="#A64B0B", stroke_width=4)
    for x, y, c in ((222, 268, SKY), (300, 232, YEL), (378, 262, MINT), (456, 292, CORAL)):
        o += line(x, y + 30, x, 380, CREAM, 6) + path(f"M{x} {y + 52}C{x - 16} {y + 30} {x - 32} {y + 18} {x - 32} {y}A32 32 0 0 1 {x + 32} {y}C{x + 32} {y + 18} {x + 16} {y + 30} {x} {y + 52}Z", "none", 0, c) + circ(x, y, 12, INK)
    return o


@cover("mountain", "prob", 1, (320, 400, 240))
def _():
    n, o = 15, ""
    z = lambda a, b: math.exp(-(a * a + b * b - 1.1 * a * b) / .34)
    pt = lambda a, b: (320 + (a - b) * 138, 356 + (a + b) * 40 - 162 * z(a, b))
    ramp = ["#7B1B38", "#9C2B3C", "#C84B3C", "#E8703A", "#F79A35", "#FFC233", "#FFE27A"]
    for i in range(n):
        for j in range(n):
            a, b, d = -1 + 2 * i / n, -1 + 2 * j / n, 2 / n
            h = z(a + d / 2, b + d / 2)
            o += poly([pt(a, b), pt(a + d, b), pt(a + d, b + d), pt(a, b + d)], ramp[min(6, int(h * 7))], stroke="#5A1029", stroke_width=2)
    return o


@cover("galton", "prob", 0, (320, 330, 210))
def _():
    o = ""
    for r in range(4):
        for c in range(r + 3): o += circ(320 + (c - (r + 2) / 2) * 42, 214 + r * 26, 6, "#F2A48F")
    hs = [1, 2, 4, 6, 7, 6, 4, 2, 1]
    for i, n in enumerate(hs):
        x = 320 + (i - 4) * 48
        for k in range(n): o += circ(x, 418 - k * 19 - 2, 10.5, [YEL, CREAM, SKY][(i + k) % 3])
    for i in range(10): o += line(320 + (i - 4.5) * 48, 430, 320 + (i - 4.5) * 48, 396, "#7E2110", 5)
    o += curve([(x, 410 - 138 * math.exp(-((x - 320) ** 2) / (2 * 88 ** 2))) for x in range(60, 582, 8)], MINT, 7)
    return o


@cover("stairs", "prob", 2, (480, 350, 210))
def _():
    o = path("M36 430V388H92V346H148V304H204V262H268V430Z", "none", 0, SKY) + path("M36 388H92V346H148V304H204V262H268", CREAM, 9)
    o += path("M604 430C520 428 486 424 452 374C420 326 410 262 356 262V430Z", "none", 0, YEL) + path("M604 420C520 418 486 414 452 366C420 320 410 262 350 262", CREAM, 9)
    o += line(268, 262, 356, 262, CREAM, 9) + line(286, 266, 286, 430, CREAM, 7) + line(338, 266, 338, 430, CREAM, 7)
    o += circ(118, 316, 20, CORAL) + circ(422, 284, 22, CORAL) + path("M446 262Q462 282 466 304", CREAM, 5) + path("M462 250Q480 272 484 296", CREAM, 5)
    return o


@cover("people", "prob", 1, (480, 330, 220))
def _():
    o = ""
    for r in range(3):
        for c in range(7):
            x, y = 70 + c * 83, 212 + r * 78; on = (r, c) == (1, 4)
            col = YEL if on else "#D9809A"
            if on: o += circ(x, y + 25, 47, "#7E1D3A")
            o += circ(x, y + 10, 14, col) + path(f"M{x - 23} {y + 60}C{x - 23} {y + 22} {x + 23} {y + 22} {x + 23} {y + 60}Z", "none", 0, col)
    return o


@cover("dice", "prob", 2, (230, 340, 200))
def _():
    def die(s, n, c):
        d = s / 4; pts = {1: [(0, 0)], 3: [(-1, -1), (0, 0), (1, 1)], 5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 6: [(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)]}[n]
        return rect(-s / 2, -s / 2, s, s, c, 24) + "".join(circ(a * d, b * d, s * .085, INK) for a, b in pts)
    o = group(die(152, 5, CREAM), transform="translate(168 322) rotate(-14)") + group(die(118, 3, YEL), transform="translate(326 354) rotate(17)")
    o += path("M412 214H570A26 26 0 0 1 596 240V304A26 26 0 0 1 570 330H478L436 366V330H412A26 26 0 0 1 386 304V240A26 26 0 0 1 412 214Z", "none", 0, SKY)
    for i, (w, c) in enumerate(((150, INK), (96, INK), (48, INK))): o += rect(412, 236 + i * 26, w, 16, c, 8, opacity=1 - i * .33)
    return o


# ── 선형대수학 ───────────────────────────────────────────────
@cover("equations", "algebra", 0, (480, 330, 200))
def _():
    R = random.Random(2); o = ""
    for i in range(11):
        o += group(rect(0, 0, 118 + R.randint(0, 46), 15, ["#3E9EA2", "#63B9BB", YEL][i % 3], 7), transform=f"translate({30 + R.randint(0, 70)} {206 + i * 19}) rotate({R.randint(-16, 16)})")
    o += arrow(262, 316, 322, 316, CREAM, 12, 32)
    o += path("M376 214H352V418H376", CREAM, 10) + path("M578 214H602V418H578", CREAM, 10)
    for r in range(4):
        for c in range(4): o += rect(378 + c * 51, 226 + r * 47, 42, 37, YEL if r == c else (CORAL if (r + 2 * c) % 5 == 1 else MINT), 7)
    return o


@cover("angle", "algebra", 1, (200, 400, 220))
def _():
    o = path("M180 348A84 84 0 0 0 148 308", YEL, 9)
    o += arrow(84, 400, 274, 222, YEL, 13, 34) + arrow(84, 400, 318, 304, MINT, 13, 34)
    R = random.Random(8)
    for r in range(4):
        for c in range(4):
            d = abs(r - c); col = [YEL, "#E0A84A", "#4E88A8", "#1F6893"][d]
            o += rect(394 + c * 52, 212 + r * 52, 46, 46, col, 8)
    return o


@cover("axes", "algebra", 2, (320, 330, 210))
def _():
    o = ""
    ox, oy = 280, 344
    ex, ey, ez = (1, .12), (-.62, .5), (0, -1)
    pt = lambda a, b, c: (ox + a * ex[0] + b * ey[0] + c * ez[0], oy + a * ex[1] + b * ey[1] + c * ez[1])
    s = 124
    for face, c in (([(0, 0, 0), (s, 0, 0), (s, s, 0), (0, s, 0)], "#2E9469"), ([(0, 0, 0), (s, 0, 0), (s, 0, s), (0, 0, s)], "#3BAA7B"), ([(0, 0, 0), (0, s, 0), (0, s, s), (0, 0, s)], "#348F6B")):
        o += poly([pt(*p) for p in face], c)
    for i in range(0, 4):
        t = s * i / 3
        for a, b in (((t, 0, 0), (t, 0, s)), ((0, 0, t), (s, 0, t)), ((0, t, 0), (0, t, s)), ((0, 0, t), (0, s, t)), ((t, 0, 0), (t, s, 0)), ((0, t, 0), (s, t, 0))): o += line(*pt(*a), *pt(*b), "#7FD3AE", 3, opacity=.7)
    o += arrow(ox, oy, *pt(268, 0, 0), YEL, 13, 34) + arrow(ox, oy, *pt(0, 170, 0), CORAL, 13, 34) + arrow(ox, oy, *pt(0, 0, 146), SKY, 13, 34)
    return o + circ(ox, oy, 11, CREAM)


@cover("four-views", "algebra", 0, (320, 330, 220))
def _():
    o = ""
    for k in range(4):
        x0 = 30 + k * 150; o += rect(x0, 232, 130, 156, "#094649", 14)
        g = lambda r, c, col: rect(x0 + 14 + c * 36, 258 + r * 36, 30, 30, col, 5)
        if k == 2 or k == 3 or k == 0:
            for r in range(3):
                for c in range(3):
                    col = {0: YEL if r == 1 and c == 1 else ("#5FB6B8" if r == 1 or c == 1 else "#1F7B7F"), 2: [YEL, CORAL, MINT][c], 3: [YEL, CORAL, MINT][r]}[k]
                    o += g(r, c, col)
        else:
            for i, col in enumerate((MINT, CORAL, YEL)): o += rect(x0 + 50 - i * 18, 250 + i * 20, 66, 76, col, 8, stroke="#094649", stroke_width=5)
    return o


@cover("solutions", "algebra", 1, (320, 330, 220))
def _():
    o = ""
    for k in range(3): o += rect(34 + k * 196, 212, 180, 134, "#0A3A58", 14)
    o += line(56, 300, 182, 232, SKY, 9) + line(70, 328, 196, 260, YEL, 9)
    o += line(250, 318, 388, 238, SKY, 9) + line(252, 240, 388, 320, YEL, 9) + circ(320, 279, 14, CREAM)
    o += line(446, 322, 586, 238, SKY, 19) + line(446, 322, 586, 238, YEL, 8)
    return o + text(124, 410, "0", 56) + text(320, 410, "1", 56) + path("M516 392C496 364 472 372 472 392S496 420 516 392S560 364 560 392S536 420 516 392Z", CREAM, 10)


@cover("erase", "algebra", 2, (230, 330, 200))
def _():
    o = path("M92 210H64V424H92", CREAM, 10) + path("M428 210H456V424H428", CREAM, 10) + line(338, 212, 338, 422, "#63B98F", 5, stroke_dasharray="2 15")
    for r in range(3):
        for c in range(3): o += text(126 + c * 78, 266 + r * 68, "1" if r == c else "0", 58, YEL if r == c else "#5FB88D")
    for r, v in enumerate(("2", "3", "-1")): o += text(394, 266 + r * 68, v, 54, CREAM)
    er = rect(-36, -66, 72, 92, SKY, 10) + rect(-36, 14, 72, 40, CORAL, 10)
    o += group(er, transform="translate(532 320) rotate(32)")
    for x, y in ((470, 402), (488, 418), (452, 420), (508, 404)): o += circ(x, y, 5, CREAM)
    return o


@cover("flatten", "algebra", 0, (170, 330, 190))
def _():
    o = poly([(56, 388), (196, 388), (232, 236), (92, 236)], "#2C9397")
    for t in (.33, .66): o += line(56 + 140 * t, 388, 92 + 140 * t, 236, "#8FD6D6", 4) + line(56 + 36 * t, 388 - 152 * t, 196 + 36 * t, 388 - 152 * t, "#8FD6D6", 4)
    o += arrow(56, 388, 196, 388, YEL, 11, 28) + arrow(56, 388, 92, 236, CORAL, 11, 28)
    o += arrow(270, 340, 356, 340, CREAM, 12, 32)
    o += line(394, 404, 604, 292, "#2C9397", 22) + arrow(394, 404, 560, 315, YEL, 11, 28) + arrow(394, 404, 480, 358, CORAL, 11, 28)
    o += path("M356 284A46 46 0 1 0 276 280", "#8FD6D6", 9) + poly([(262, 262), (296, 272), (270, 298)], "#8FD6D6") + line(276, 222, 356, 300, CORAL, 11)
    return o + text(520, 268, "0", 60, YEL)


@cover("eigen", "algebra", 1, (320, 340, 210))
def _():
    o = ""; cx, cy = 320, 322
    T = lambda x, y: (cx + x * 1.28 + y * .62, cy - (x * .2 + y * .86))
    for i in range(-3, 4):
        o += line(*T(i * 42, -96), *T(i * 42, 96), "#3580AC", 4) + line(*T(-126, i * 32), *T(126, i * 32), "#3580AC", 4)
    for a, b in (((cx, cy), (cx - 92, cy - 76)), ((cx, cy), (cx - 30, cy + 92))):
        o += arrow(*a, *b, "#7FB9D8", 8, 24)
    o += line(cx - 250, cy + 74, cx + 250, cy - 74, YEL, 5, stroke_dasharray="2 14") + arrow(cx, cy, cx + 214, cy - 63.5, YEL, 15, 40) + arrow(cx, cy, cx + 118, cy - 35, CORAL, 15, 36)
    return o + circ(cx, cy, 11, CREAM)


@cover("one-line", "algebra", 2, (320, 320, 210))
def _():
    R = random.Random(5); o = ""; a = -.36
    for _i in range(64):
        u, v = R.gauss(0, 106), R.gauss(0, 27)
        if abs(u) > 250: continue
        x, y = 320 + u * math.cos(a) - v * math.sin(a), 322 + u * math.sin(a) + v * math.cos(a)
        if y > 204: o += circ(x, y, 9, [MINT, "#66C79B", CREAM][_i % 3])
    o += arrow(320, 322, 320 - 48 * math.sin(a) * -1.5, 322 - 72 * math.cos(a) * 1, SKY, 11, 30)
    return o + arrow(86, 410, 556, 233, YEL, 15, 42)


@cover("svd", "algebra", 0, (430, 330, 210))
def _():
    def M(x, y, r, c, col, d=27, g=5):
        return "".join(rect(x + j * (d + g), y + i * (d + g), d, d, col(i, j), 5) for i in range(r) for j in range(c))
    o = M(28, 262, 3, 5, lambda i, j: [CREAM, "#9FD9D8", "#5FB6B8"][(i * 2 + j) % 3])
    o += line(204, 300, 226, 300, CREAM, 8) + line(204, 318, 226, 318, CREAM, 8)
    o += M(246, 262, 3, 3, lambda i, j: CORAL) + M(352, 274, 3, 5, lambda i, j: YEL if i == j else "#0A4A4D", 20, 4)
    o += M(486, 246, 5, 5, lambda i, j: MINT, 22, 4)
    return o


@cover("right-angle", "algebra", 2, (230, 400, 230))
def _():
    o = line(60, 404, 590, 404, "#4FAE85", 6)
    o += arrow(150, 404, 490, 404, YEL, 14, 38) + arrow(150, 404, 356, 236, "#8BD3B2", 11, 32, opacity=.75) + arrow(150, 404, 150, 226, CORAL, 14, 38)
    o += line(356, 246, 356, 396, CREAM, 6, stroke_dasharray="2 15") + line(160, 236, 340, 236, CREAM, 6, stroke_dasharray="2 15")
    return o + path("M150 366H188V404", CREAM, 7) + path("M262 262C236 236 214 232 190 238", SKY, 8) + poly([(178, 242), (204, 224), (206, 254)], SKY)


@cover("qr", "algebra", 1, (330, 330, 210))
def _():
    def M(x, col): return "".join(rect(x + j * 41, 244 + i * 41, 36, 36, col(i, j), 6) for i in range(4) for j in range(3) if col(i, j))
    o = M(34, lambda i, j: [SKY, CREAM, "#5BA7D1"][(i + 2 * j) % 3]) + line(176, 312, 202, 312, CREAM, 8) + line(176, 332, 202, 332, CREAM, 8)
    o += M(226, lambda i, j: [YEL, MINT, CORAL][j])
    o += "".join(rect(394 + j * 66, 236 + i * 58, 60, 52, CREAM if j >= i else "#0A3A58", 8) for i in range(3) for j in range(3))
    return o + path("M388 232L594 232L594 408Z", YEL, 7)


# ── 표지가 없는 글에 쓰는 카테고리 표지 ─────────────────────
@cover("default-paper", "paper", 0, (430, 300, 230))
def _():
    o = ""
    for i, c in enumerate(("#6A60E0", SKY, CREAM)): o += group(rect(0, 0, 170, 214, c, 12), transform=f"translate({196 + i * 46} {196 + i * 14}) rotate({-8 + i * 7})")
    return o + group("".join(rect(24, 30 + i * 24, 122 - 40 * (i == 5), 11, "#CFC6AE" if i else CORAL, 5) for i in range(6)), transform="translate(288 224) rotate(6)")


@cover("default-algebra", "algebra", 0, (320, 330, 220))
def _():
    o = ""
    for r in range(4):
        for c in range(8): o += rect(80 + c * 61, 202 + r * 57, 50, 46, [YEL, MINT, "#2C9397", "#1B7D81", CORAL][(r * 3 + c * 2) % 5], 9)
    return o


@cover("default-prob", "prob", 0, (320, 400, 230))
def _():
    return "".join(rect(64 + i * 40, 420 - h, 32, h, [YEL, CREAM, "#F2A48F"][i % 3], 7) for i, h in enumerate([int(18 + 190 * math.exp(-((i - 6) ** 2) / 10)) for i in range(13)]))


@cover("default-odd", "odd", 1, (320, 330, 200))
def _():
    return path("M252 286C252 190 396 196 388 284C384 330 320 326 320 372", "#C6F432", 30) + circ(320, 418, 18, "#C6F432") + "".join(circ(x, y, r, c) for x, y, r, c in ((120, 280, 12, CORAL), (170, 380, 9, SKY), (500, 250, 10, YEL), (540, 370, 13, MINT), (90, 400, 7, CREAM), (580, 300, 7, CREAM)))


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, svg in covers.items(): (OUT / f"{name}.svg").write_text(svg, "utf-8")
    print(f"표지 {len(covers)}개, 가장 큰 파일 {max(len(s) for s in covers.values()) / 1024:.1f}KB")
