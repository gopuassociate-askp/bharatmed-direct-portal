#!/usr/bin/env bash
# Puts the server program back to how it was before 1 January: no phone consent rule, no hospital contacts form, no Google phone lookup.
# Deletes the trial files and stored lookup results. Moves any held phone numbers or hospital submissions to a backup folder (nothing is lost).
# Keeps your keys, owner password, listings and waiting list.
set -e
D=/opt/doctor-finder
BASE=https://raw.githubusercontent.com/gopuassociate-askp/bharatmed-direct-portal/2013f10ff4c89f5d3be54072e4ad9db18c8b1a85/_source/doctor-finder
[ -f "$D/web.env" ] || { echo "Your saved settings were not found. Nothing changed. Please tell Claude."; exit 1; }
curl -fsSL "$BASE/web.mjs" -o "$D/web.mjs.new"
curl -fsSL "$BASE/contribute-check.js" -o "$D/contribute-check.js.new"
chmod 644 "$D/web.mjs.new" "$D/contribute-check.js.new"
mv "$D/web.mjs.new" "$D/web.mjs"; mv "$D/contribute-check.js.new" "$D/contribute-check.js"
docker rm -f doctor-finder-web >/dev/null 2>&1 || true
docker run -d --name doctor-finder-web --restart unless-stopped --user 1000:1000 --memory 256m --cpus 0.5 \
  -p 8787:8787 --env-file "$D/web.env" -v "$D/web.mjs":/app/web.mjs:ro -v "$D/contribute-check.js":/app/contribute-check.js:ro -v "$D/public":/www node:22-alpine node /app/web.mjs >/dev/null
mkdir -p "$D/backup-1-jan"
for f in listed-phone-held.jsonl hospital-contacts-held.jsonl; do for p in "$D/public/$f" "$D/$f"; do [ -f "$p" ] && mv "$p" "$D/backup-1-jan/" && echo "Moved to backup: $f"; done; done
rm -rf "$D/pilot" "$D/public/phone-cache.json" "$D/phone-cache.json"
sleep 4
ok() { curl -fsS --max-time 5 "http://127.0.0.1:8787/$1" >/dev/null; }
for f in bhopal.json photos.json listed.json contributed.json live-found.json; do if ok $f; then echo "$f: ON"; else echo "$f: not answering. Please tell Claude."; fi; done
if curl -sS --max-time 10 -XPOST http://127.0.0.1:8787/waitlist -d '{"consent":false}' | grep -q 'agreement box'; then echo "Waiting list receiver: ON"; else echo "Waiting list receiver: not answering. Please tell Claude."; fi
if grep -q "phoneLookup\|hospital-contacts\|phoneConsent" "$D/web.mjs"; then echo "Today's changes: STILL PRESENT. Please tell Claude."; else echo "Today's changes: reverted"; fi
[ -e "$D/pilot" ] && echo "Trial files: still present. Please tell Claude." || echo "Trial files and stored lookup results: deleted"
