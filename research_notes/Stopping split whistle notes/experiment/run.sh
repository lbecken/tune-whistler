#!/bin/bash
# Reproduces the numbers in reports/Stopping split whistle notes.md (≈1.4 GB download, ≈30 min; then ≈2 min).
# Needs: npm ci in the repo, python3 with numpy and scikit-learn. Data goes to $WHISTLE_DATA, never into the repo.
set -e; cd "$(dirname "$0")"; : "${WHISTLE_DATA:?set it to a folder outside the repo}"; export WHISTLE_DATA
mkdir -p "$WHISTLE_DATA"/{w,fr,sy}
(cd ../../.. && npx rolldown "$OLDPWD/entry.ts" --file "$OLDPWD/engine.mjs" --format esm --platform node)
if [ -z "$SKIP_DOWNLOAD" ]; then python3 index.py . "$WHISTLE_DATA/index.json"; python3 get.py . "$WHISTLE_DATA/index.json" "$WHISTLE_DATA/w"; fi
for i in 0 1 2 3; do node frames.mjs "$WHISTLE_DATA/w" "$WHISTLE_DATA/fr" $i 4 & done; wait
for i in 0 1 2 3; do node synthframes.mjs "$WHISTLE_DATA/sy" $i & done; wait
node ml_dump.mjs; python3 train.py; node split_types.mjs; node heldout.mjs; node intended_tune.mjs
