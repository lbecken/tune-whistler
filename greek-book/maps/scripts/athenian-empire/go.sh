set -e
cd /home/user/tune-whistler/greek-book
node /tmp/claude-0/s/569447175945/scratchpad/w25s1/genspec.mjs maps/athenian-empire.json /tmp/claude-0/s/569447175945/scratchpad/w25s1/roles.json
node tools/map.mjs maps/athenian-empire.json 2>&1 | grep -v "^map" || true
node /tmp/claude-0/s/569447175945/scratchpad/w25s1/finish.mjs assets/maps/athenian-empire.svg /tmp/claude-0/s/569447175945/scratchpad/w25s1/roles.json assets/maps/p5-c25-s1-athenian-empire.svg
node tools/build.mjs --only p5-c25-s1 --no-pdf --png | tail -1 && node tools/lint.mjs --only p5-c25-s1 ; python3 tools/scopecheck.py | tail -1
sed 's#<head>#<head><base href="file:///home/user/tune-whistler/greek-book/dist/">#' dist/book.html > /tmp/claude-0/s/569447175945/scratchpad/w25s1/book.html
