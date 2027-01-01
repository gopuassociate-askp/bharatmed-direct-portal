#!/usr/bin/env bash
# Updates the free listing form rule: a phone number is kept only with a separate consent tick; unmatched numbers are held privately. Keeps your keys and owner password. Touches only doctor-finder things.
set -e
D=/opt/doctor-finder
BASE=https://raw.githubusercontent.com/gopuassociate-askp/bharatmed-direct-portal/1662e94aa55b3c68e2b5df973b3653f4bee9d358/_source/doctor-finder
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
if grep -q hospital-contacts "$D/web.mjs" && ok listed.json; then echo "Hospital contacts and own-page phone rule: ON"; else echo "Hospital contacts and own-page phone rule: not answering. Please tell Claude."; fi
