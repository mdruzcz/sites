#!/usr/bin/env bash
# Copies the code both sites share from permanent-lighting-london to permanent-lighting-woodstock.
# Per-site files are left alone: src/lib/site.ts, src/lib/fonts.ts, src/lib/photos.json,
# src/content, src/app/icon.svg, public/, supabase/, next.config.mjs, package.json.
set -euo pipefail
cd "$(dirname "$0")/.."
DEST=../permanent-lighting-woodstock
mkdir -p "$DEST/src/components" "$DEST/src/lib" "$DEST/src/app" "$DEST/scripts"
cp -r src/components/. "$DEST/src/components/"
for f in content.ts gtm.ts jsonld.tsx leads.ts pricing.ts seo.ts site-types.ts types.ts; do cp "src/lib/$f" "$DEST/src/lib/$f"; done
(cd src/app && find . -type f ! -name icon.svg -print0 | while IFS= read -r -d '' f; do mkdir -p "../../$DEST/src/app/$(dirname "$f")"; cp "$f" "../../$DEST/src/app/$f"; done)
cp scripts/build-images.cjs scripts/build-content.mjs "$DEST/scripts/"
echo "synced shared code to $DEST"
