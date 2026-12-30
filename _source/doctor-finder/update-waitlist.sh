#!/usr/bin/env bash
# Adds the waiting-list receiver (/waitlist). Also keeps /contribute.  (doctors and hospitals from any country, names checked against a public page). Keeps your keys and owner password. Touches only doctor-finder things.
set -e
D=/opt/doctor-finder
BASE=https://raw.githubusercontent.com/gopuassociate-askp/bharatmed-direct-portal/e2a183d5b6be4c5b838fae1d732752e4ce75465d/_source/doctor-finder
[ -f "$D/web.env" ] || { echo "Your saved settings were not found. Nothing changed. Please tell Claude."; exit 1; }
curl -fsSL "$BASE/web.mjs" -o "$D/web.mjs.new"
curl -fsSL "$BASE/contribute-check.js" -o "$D/contribute-check.js.new"
chmod 644 "$D/web.mjs.new" "$D/contribute-check.js.new"
cp -p "$D/web.mjs" "$D/web.mjs.before-contribute" 2>/dev/null || true
mv "$D/web.mjs.new" "$D/web.mjs"; mv "$D/contribute-check.js.new" "$D/contribute-check.js"
docker rm -f doctor-finder-web >/dev/null 2>&1 || true
docker run -d --name doctor-finder-web --restart unless-stopped --user 1000:1000 --memory 256m --cpus 0.5 \
  -p 8787:8787 --env-file "$D/web.env" -v "$D/web.mjs":/app/web.mjs:ro -v "$D/contribute-check.js":/app/contribute-check.js:ro -v "$D/public":/www node:22-alpine node /app/web.mjs >/dev/null
sleep 4
ok() { curl -fsS --max-time 5 "http://127.0.0.1:8787/$1" >/dev/null; }
for f in bhopal.json photos.json listed.json contributed.json live-found.json; do if ok $f; then echo "$f: ON"; else echo "$f: not answering. Please tell Claude."; fi; done
if curl -sS --max-time 10 -XPOST http://127.0.0.1:8787/waitlist -d '{"consent":false}' | grep -q 'agreement box'; then echo "Waiting list receiver: ON"; else echo "Waiting list receiver: not answering. Please tell Claude."; fi
