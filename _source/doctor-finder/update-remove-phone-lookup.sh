#!/usr/bin/env bash
# Removes the Google phone lookup from the server: puts back the server program without it and deletes its stored results and the trial files. Keeps your keys, owner password, listings and waiting list.
set -e
D=/opt/doctor-finder
BASE=https://raw.githubusercontent.com/gopuassociate-askp/bharatmed-direct-portal/cd532cffb77b58f84629c5cded1fe39308f2376f/_source/doctor-finder
[ -f "$D/web.env" ] || { echo "Your saved settings were not found. Nothing changed. Please tell Claude."; exit 1; }
curl -fsSL "$BASE/web.mjs" -o "$D/web.mjs.new"
curl -fsSL "$BASE/contribute-check.js" -o "$D/contribute-check.js.new"
chmod 644 "$D/web.mjs.new" "$D/contribute-check.js.new"
mv "$D/web.mjs.new" "$D/web.mjs"; mv "$D/contribute-check.js.new" "$D/contribute-check.js"
docker rm -f doctor-finder-web >/dev/null 2>&1 || true
docker run -d --name doctor-finder-web --restart unless-stopped --user 1000:1000 --memory 256m --cpus 0.5 \
  -p 8787:8787 --env-file "$D/web.env" -v "$D/web.mjs":/app/web.mjs:ro -v "$D/contribute-check.js":/app/contribute-check.js:ro -v "$D/public":/www node:22-alpine node /app/web.mjs >/dev/null
rm -rf "$D/pilot" "$D/public/phone-cache.json" "$D/phone-cache.json"
sleep 4
ok() { curl -fsS --max-time 5 "http://127.0.0.1:8787/$1" >/dev/null; }
for f in bhopal.json photos.json listed.json contributed.json live-found.json; do if ok $f; then echo "$f: ON"; else echo "$f: not answering. Please tell Claude."; fi; done
if grep -q phoneLookup "$D/web.mjs"; then echo "Phone lookup: STILL PRESENT. Please tell Claude."; else echo "Phone lookup: removed"; fi
[ -e "$D/pilot" ] && echo "Trial files: still present. Please tell Claude." || echo "Trial files and stored lookup results: deleted"
