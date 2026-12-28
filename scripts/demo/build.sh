#!/usr/bin/env bash
# Static, read-only demo of the KubeTower console, served by the site at /demo/.
# Usage: build.sh <kubetower-clone> <tag> [out-dir, public/demo by default]
# Builds a throwaway archive of the tag: the clone is not modified.
set -euo pipefail
HERE=$(dirname "$(readlink -f "$0")")
REPO=$1 TAG=$2 OUT=$(readlink -m "${3:-$HERE/../../public/demo}")
WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT
git -C "$REPO" archive "$TAG" web CHANGELOG.md LICENSE internal/web/static/pwa/icon.svg | tar -x -C "$WORK"
mkdir -p "$WORK/web/demo"
cp "$HERE"/{index.html,main.tsx,shim.ts,answers.ts,world.ts,console.ts,extra-answers.ts,kafka.ts,kafka-answers.ts,extras.ts,world.test.ts,demo.css,vite.demo.config.ts,vitest.demo.config.ts,tsconfig.demo.json} "$WORK/web/demo/"
printf 'declare const __KT_SOURCE__: string;\ndeclare const __KT_CONSOLE__: string;\n' > "$WORK/web/demo/env.d.ts"
cd "$WORK/web"
# The fixtures are invented, but some look like a real network: documentation addresses
# before they reach the bundle. The check at the end refuses what is left.
python3 -I "$HERE/guard.py" scrub measure
# A server's own paths and version, not a person's machine.
sed -i -E "s#/home/user/\.local/state/kubetower#/var/lib/kubetower#; s#/home/user/\.kube/config#/etc/kubetower/kubeconfig#; s#kubetower 0\.4\.0 \([^)]*\)#kubetower $TAG#; s#withoutPassword: true#withoutPassword: false#" measure/site.fixture.ts
# The filter's help and the changelog carry example addresses.
sed -i -E 's/\b10\.0\.(0\.0|1\.7)/203.0.113.\1/g; s/203\.0\.113\.0\.0\/16/203.0.113.0\/24/g; s/203\.0\.113\.1\.7/203.0.113.7/g' ui/src/pages/resources/filterText.ts ../CHANGELOG.md
# The badge, in the top bar: what this is, its source and its licenses (AGPL).
python3 -I "$HERE/badge.py" ui/src/shell/Topbar.tsx
npx -y "$(node -p "require('./package.json').packageManager.split('+')[0]")" install --frozen-lockfile >/dev/null
# The answers against the console's own contract, then against each other.
npx tsc -p demo/tsconfig.demo.json
npx vitest run --root . --config demo/vitest.demo.config.ts demo/
KT_CONSOLE="https://github.com/thonicdev/kubetower/tree/$TAG" KT_SOURCE="https://github.com/thonicdev/kubetower-site/tree/main/scripts/demo" KT_DEMO_OUT="$OUT" npx vite build --config demo/vite.demo.config.ts --logLevel warn
cp "$WORK/LICENSE" "$OUT/LICENSE.txt"
node "$HERE/notices.mjs" build/third-party-npm.json "$OUT/THIRD_PARTY_NOTICES.txt"
cp "$WORK/internal/web/static/pwa/icon.svg" "$OUT/icon.svg"
python3 -I "$HERE/guard.py" check "$OUT"
du -sh "$OUT"
