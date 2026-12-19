#!/usr/bin/env bash
# Build the static site and publish it to the gh-pages branch (GitHub Pages "Deploy from a branch").
set -euo pipefail
REPO_NAME="$(basename "$(git rev-parse --show-toplevel)")"
NEXT_PUBLIC_BASE_PATH="/${REPO_NAME}" npx next build
touch out/.nojekyll
TMP="$(mktemp -d)"
cp -R out/. "$TMP"
cd "$TMP"
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy $(date -u +%Y-%m-%dT%H:%MZ)"
git push -f "$(cd - >/dev/null && git remote get-url origin)" gh-pages
