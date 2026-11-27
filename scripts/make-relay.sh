#!/usr/bin/env bash
# Stage a Firebase preview deploy folder from the static export.
# Usage: scripts/make-relay.sh <target-dir>
# Writes nextjs-site/ (the built out/ files), firebase.json and .github/workflows/nextjs-preview.yml.
set -euo pipefail
target="${1:?target dir}"
[ -d out ] || { echo "run npm run build first" >&2; exit 1; }
mkdir -p "$target/nextjs-site" "$target/.github/workflows"
rsync -a --delete out/ "$target/nextjs-site/"
# /404 must serve the 404 page directly (a 404/ folder would redirect it to /404/).
rm -rf "$target/nextjs-site/404"
cat > "$target/firebase.json" <<'JSON'
{
  "hosting": {
    "site": "orpita-studio",
    "public": "nextjs-site",
    "ignore": ["**/.*"],
    "rewrites": [{ "source": "/404", "destination": "/404.html" }],
    "headers": [
      {
        "source": "**",
        "headers": [
          { "key": "Cache-Control", "value": "no-cache" },
          { "key": "X-Robots-Tag", "value": "noindex, nofollow" }
        ]
      }
    ]
  }
}
JSON
cat > "$target/.github/workflows/nextjs-preview.yml" <<'YAML'
name: Next.js preview
on:
  push:
    branches:
      - nextjs-preview-deploy
permissions:
  contents: read
jobs:
  preview:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          projectId: orpita-studio
          channelId: nextjs-preview
          expires: 7d
YAML
echo "staged in $target"
