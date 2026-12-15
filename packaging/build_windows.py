"""Build a single offline Windows executable from the same files as the web edition."""
from pathlib import Path
from subprocess import run
from zipfile import ZipFile, ZIP_STORED
import struct
import sys

root = Path(__file__).resolve().parents[1]
out = root / "build"
out.mkdir(exist_ok=True)
run([sys.executable, str(root / "packaging/build_web.py")], check=True)
dist = root / "dist"
payload = out / "Game.zip"
with ZipFile(payload, "w", ZIP_STORED) as archive:
    for p in [dist / "index.html", *sorted((dist / "assets/web").glob("*.webp"))]:
        archive.write(p, p.relative_to(dist).as_posix())

# Reuse the project logo at Windows icon sizes. sips ships with macOS.
sizes = (32, 48, 128, 256)
frames = []
for size in sizes:
    frame = out / f"icon{size}.png"
    run(["sips", "-Z", str(size), str(root / "assets/png/AppIcon.png"), "--out",
         str(frame)], check=True, capture_output=True)
    frames.append(frame.read_bytes())
ico = out / "Alchemised.ico"
offset = 6 + 16 * len(sizes)
with ico.open("wb") as stream:
    stream.write(struct.pack("<HHH", 0, 1, len(sizes)))
    for size, frame in zip(sizes, frames):
        stream.write(struct.pack("<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32, len(frame), offset))
        offset += len(frame)
    stream.write(b"".join(frames))
exe = out / "Alchemised-Windows-0.12.2.exe"
run(["mcs", "-sdk:4.7.2", "-target:winexe", "-platform:anycpu", "-optimize+",
     "-r:System.Windows.Forms", "-r:System.IO.Compression", f"-win32icon:{ico}",
     f"-resource:{payload},Game.zip", f"-out:{exe}", str(root / "packaging/WindowsPlayer.cs")],
    check=True)
run(["mono", str(exe), "--verify"], check=True)
print(f"Verified {exe.name} ({exe.stat().st_size} bytes)")
