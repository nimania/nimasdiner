#!/usr/bin/env bash
# Rebuild the personal pages with the newest video and writing lists.
# Design and text stay at the approved commit in content/personal-home/SOURCE; only data comes from main.
# On any failure the committed pages are restored, so the site still deploys.
set -euo pipefail
cd "$(dirname "$0")/.."
trap 'echo "Refresh failed; using committed pages." >&2; git checkout -q -- content/personal-home assets/personal; git clean -fdq content/personal-home assets/personal' ERR
sha=$(tr -d '[:space:]' < content/personal-home/SOURCE)
[[ "$sha" =~ ^[0-9a-f]{40}$ ]]
tmp=$(mktemp -d)
git clone -q https://github.com/nimania/nimaafsharnaderi.git "$tmp/site"
git -C "$tmp/site" checkout -q "$sha"
git -C "$tmp/site" checkout -q origin/main -- content/videos.json content/writing.json assets/videos
python3 "$tmp/site/build.py"
python3 tools/import-personal-home.py "$tmp/site"
# The catalogue is maintained on this site; refreshing upstream video/writing data must not replace its current approved index.
# Preserve locally approved postal design and unchanged form during the data-only refresh.
git checkout -q -- content/personal-home/references.html content/personal-home/nameh.html content/personal-home/nima.html
rm -rf "$tmp"
