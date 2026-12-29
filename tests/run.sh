#!/bin/sh
# Runs tests/test.html (questions) and tests/ui.html (click-through) in headless Chrome and prints the result.
cd "$(dirname "$0")/.." || exit 1
CHROME_BIN=${CHROME_BIN:-google-chrome}
# With no arguments it runs both; name one (run.sh test, run.sh ui) to run them side by side.
for t in ${@:-test ui}; do
  if ! html=$("$CHROME_BIN" --headless=new --disable-gpu --no-sandbox --allow-file-access-from-files \
    --virtual-time-budget=240000 --dump-dom "file://$PWD/tests/$t.html" 2>/dev/null); then
    echo "Chrome failed while running tests/$t.html" >&2
    exit 1
  fi
  title=$(printf '%s\n' "$html" | sed -n 's:.*<title>\([^<]*\)</title>.*:\1:p')
  result=$(printf '%s\n' "$html" | sed -n '/<pre id="out">/,/<\/pre>/p' | sed 's/<title>[^<]*<\/title>//;s/<[^>]*>//g')
  printf '%s\n%s\n' "$title" "$result"
  if [ "$title" != PASS ]; then
    echo "tests/$t.html did not report PASS" >&2
    exit 1
  fi
done
