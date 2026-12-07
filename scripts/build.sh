#!/usr/bin/env bash
# Packs the extension into dist/env-badge-v<version>.zip (only files Chrome needs).
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=$(node -p "require('./manifest.json').version")
OUT="dist/env-badge-v${VERSION}.zip"
mkdir -p dist
rm -f "$OUT"
zip -qr "$OUT" manifest.json shared.js content.js popup.html popup.js options.html options.js icons LICENSE
echo "$OUT"
