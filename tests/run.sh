#!/bin/sh
# Runs tests/test.html (questions) and tests/ui.html (click-through) in headless Chrome and prints the result.
cd "$(dirname "$0")/.." || exit 1
for t in test ui; do
google-chrome --headless=new --disable-gpu --no-sandbox --allow-file-access-from-files \
  --virtual-time-budget=240000 --dump-dom "file://$PWD/tests/$t.html" 2>/dev/null \
  | sed -n '/<title>/p;/<pre id="out">/,/<\/pre>/p' | sed 's/<[^>]*>//g'
done
