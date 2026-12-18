#!/usr/bin/env bash
# Zips the inkwell-note skill from the inkwell repo into public/downloads/.
# Usage: scripts/package-skill.sh [path-to-inkwell-repo]
set -euo pipefail
repo="${1:-../inkwell}"
out="$(cd "$(dirname "$0")/.." && pwd)/public/downloads/inkwell-note.zip"
rm -f "$out"
(cd "$repo/skills" && zip -qr "$out" inkwell-note -x '*.DS_Store')
echo "wrote $out"
