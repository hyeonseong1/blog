#!/usr/bin/env python3
"""링크를 공유할 때 보이는 그림 만들기. 카카오톡 같은 곳은 SVG를 보여 주지 않아 표지를 JPG로 바꿔 둡니다.

  python3 -I tools/share.py    assets/img/covers/*.svg → assets/img/share/*.jpg (1200x630), 첫 화면용 home.jpg

표지 그림을 새로 그렸거나 고쳤을 때만 실행합니다. cairosvg와 Pillow가 필요합니다.
표지 위쪽은 문구 자리라 비어 있으므로 아래쪽을 잘라 씁니다.
"""
import io, pathlib, cairosvg
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent / "assets" / "img"
W, H, HOME = 1200, 630, ["tower", "angle", "galton", "robot"]
out = ROOT / "share"; out.mkdir(exist_ok=True)
save = lambda im, name: im.save(out / (name + ".jpg"), quality=86, optimize=True, progressive=True)
made = {}
for f in sorted((ROOT / "covers").glob("*.svg")):
    im = Image.open(io.BytesIO(cairosvg.svg2png(url=str(f), output_width=W * 2, output_height=W * 2 * 440 // 640))).convert("RGB")
    im = im.resize((W, W * 440 // 640), Image.LANCZOS)
    made[f.stem] = im.crop((0, im.height - H, W, im.height)); save(made[f.stem], f.stem)
home = Image.new("RGB", (W, H))
for i, name in enumerate(HOME): home.paste(made[name].resize((W // 2, H // 2), Image.LANCZOS), (i % 2 * W // 2, i // 2 * H // 2))
save(home, "home")
print(len(made) + 1, "장")
