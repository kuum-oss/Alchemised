"""Build a standalone, smaller browser distribution. Needs cwebp (libwebp)."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from subprocess import run

root = Path(__file__).resolve().parents[1]
src = root / "assets/png"
dist = root / "dist"
out = dist / "assets/web"
out.mkdir(parents=True, exist_ok=True)
images = sorted(src.glob("*.png"))

def encode(p):
    target = out / (p.stem + ".webp")
    if target.exists() and target.stat().st_size and target.stat().st_mtime > max(
            p.stat().st_mtime, Path(__file__).stat().st_mtime):
        return
    options = ["-q", "88", "-m", "4", "-alpha_q", "100"]
    if p.name == "AppIcon.png":
        options += ["-resize", "192", "192"]
    run(["cwebp", "-quiet", *options, str(p), "-o", str(target)], check=True)

with ThreadPoolExecutor(max_workers=3) as pool:
    list(pool.map(encode, images))
assert {f.stem for f in out.glob("*.webp")} == {p.stem for p in images}

html = (root / "game.html").read_text(encoding="utf-8")
local = "return assets[file]||'assets/png/'+file"
assert html.count(local) == 1
html = html.replace(local, "return assets[file]||'assets/web/'+file.slice(0,-4)+'.webp'")
html = html.replace('href="assets/png/AppIcon.png"', 'href="assets/web/AppIcon.webp"')
critical = ["ferron", "dawn12", "lab", "ward"]
links = [f'<link rel="preload" as="image" href="assets/web/{name}.webp" fetchpriority="high">' for name in critical]
html = html.replace("<title>", "\n".join(links) + "\n<title>", 1)
assert "assets/png/" not in html
(dist / "index.html").write_text(html, encoding="utf-8")
print(len(images), "WebP files,", sum(p.stat().st_size for p in out.glob("*.webp")), "bytes")
