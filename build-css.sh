#!/bin/sh
# Rebuild assets/hc-bundle.css from the hc-*.css source files (run after editing any of them).
cd "$(dirname "$0")/assets" || exit 1
: > hc-bundle.css
for c in base tokens intro header hero channels wall shop home india motion mobile interactions discovery theme; do
  printf '/* ---- %s ---- */\n' "$c" >> hc-bundle.css; cat "hc-$c.css" >> hc-bundle.css; printf '\n' >> hc-bundle.css
done
echo "hc-bundle.css rebuilt"
