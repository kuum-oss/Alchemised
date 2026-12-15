#!/bin/bash
set -eu
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
python3 repack.py
node test.cjs
book="${ALCHEMISED_EPUB:-../Alchemised.epub}"
if [ -z "${ALCHEMISED_EPUB:-}" ] && [ ! -f "$book" ]; then
  candidates=(../*Alchemised*.epub)
  if [ "${#candidates[@]}" -eq 1 ]; then book="${candidates[0]}"; fi
fi
if [ -f "$book" ]; then
  python3 verify_book.py "$book"
else
  echo "EPUB рядом с проектом не найден. Сверка текста пропущена."
fi
bash build.sh
if [ "${1:-}" != "--check" ]; then
  /usr/bin/open -n Alchemised-0.12.2.app
fi
