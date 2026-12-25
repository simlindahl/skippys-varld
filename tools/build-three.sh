#!/usr/bin/env bash
# Run only when changing Three.js imports or the pinned dependency versions.
set -euo pipefail
out="$(cd "$(dirname "$0")/../src/wwwroot" && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
npm install --ignore-scripts --no-audit --no-fund three@0.160.1 esbuild@0.25.0
exports=$(grep -ohE '(THREE|T)\.[A-Z][A-Za-z0-9_]+' "$out/title3d.js" "$out/playToken.js" "$out/cottage.js" "$out/host.js" |
  cut -d. -f2 | LC_ALL=C sort -u | paste -sd, -)
echo "export {$exports} from 'three';" > entry.js
node_modules/.bin/esbuild entry.js --bundle --format=esm --minify --legal-comments=inline --outfile="$out/three.module.js"
cp node_modules/three/LICENSE "$out/THREE-LICENSE.txt"
