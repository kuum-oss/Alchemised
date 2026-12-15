"""Check the English story passages against the user's unmodified EPUB, offline."""
from pathlib import Path
from xml.etree import ElementTree
from zipfile import ZipFile
import collections, json, subprocess, sys
here=Path(__file__).resolve().parent
story=json.loads(subprocess.check_output(["node", "test.cjs", "--book"], cwd=here))
normalize=lambda text:" ".join(text.split())
chapters={}
with ZipFile(sys.argv[1]) as epub:
    for n in sorted(set(item[3] for item in story.values())):
        files=sorted(name for name in epub.namelist() if name.startswith(f"EPUB/xhtml/chapter{n:03d}_split_") and name.endswith(".xhtml"))
        assert files, f"Chapter {n} not found in the source edition"
        chapters[n]=[normalize("".join(p.itertext())) for name in files for p in ElementTree.fromstring(epub.read(name)).findall("./{*}body//{*}p")]
numbered={n:[x for x in paragraphs if x and 'OceanofPDF.com' not in x] for n,paragraphs in chapters.items()}
missing=[]
counts=collections.Counter()
for name,(_,english,translation,chapter,*rest) in story.items():
    candidates=chapters[chapter]
    if chapter>=10:
        paragraph=rest[1]
        candidates=numbered[chapter][paragraph-1:paragraph]
    if not english.strip() or not translation.strip() or not any(normalize(english) in p for p in candidates):
        missing.append(name)
    else:
        counts[chapter]+=1
for n in sorted(counts):
    print(f"Глава {n} — {counts[n]}")
if missing:
    raise SystemExit(f"Нужно проверить {missing}")
print(f"Проверено английских фрагментов — {sum(counts.values())}. Все совпали. Проверка учитывает регистр и пунктуацию. Перевод автоматически не оценивается.")
