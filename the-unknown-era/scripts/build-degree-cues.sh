#!/usr/bin/env bash
# bundles the cue exporter with esbuild and writes src/degree/data/cues.json
set -euo pipefail
cd "$(dirname "$0")/.."
npx esbuild scripts/export-degree-cues.tsx --bundle --platform=node --format=esm --jsx=automatic --packages=external --outfile=node_modules/.cache/export-degree-cues.mjs --log-level=warning
node node_modules/.cache/export-degree-cues.mjs src/degree/data/cues.json
