#!/bin/bash
# Fresh clone, follow the README's three commands, then play the guided run three times and run
# every check. Usage: bash ops/tools/fresh-clone.sh [branch]
set -u
REPO=/Users/muazhusaini/Documents/Project/lancar/repo
BRANCH=${1:-main}
WORK=$(mktemp -d /private/tmp/claude-501/s/879336871576/scratchpad/clone.XXXXXX)
PORT=8231
cd "$WORK" && git clone -q --branch "$BRANCH" "$REPO" lancar && cd lancar || exit 1
echo "cloned $(git log --oneline | head -1) into $WORK/lancar ($(git ls-files | wc -l | tr -d ' ') files)"
python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 &
SRV=$!
sleep 1
fail=0
for i in 1 2 3; do
  out=$(node "$REPO/ops/tools/take.js" "" "" "http://127.0.0.1:$PORT/web/" 2>&1); code=$?
  echo "run $i: $(echo "$out" | grep '^== seed') | captions $(echo "$out" | grep -c '^  \[') | lost $(echo "$out" | grep MANUALJSON | sed 's/.*"lost":\(\[[0-9,]*\]\).*/\1/') | exit $code"
  echo "$out" | grep MANUALJSON | shasum | cut -c1-12
  [ $code -ne 0 ] && fail=1 && echo "$out" | grep FAIL
done
for t in web/tests/check-*.js; do r=$(node "$t" 2>&1 | tail -1); echo "$t: $r"; echo "$r" | grep -q "ALL CHECKS PASSED" || fail=1; done
kill $SRV
echo "RESULT: $([ $fail -eq 0 ] && echo PASS || echo FAIL)"
