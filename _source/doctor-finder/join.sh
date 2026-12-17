#!/usr/bin/env bash
# Turns on the free listing form for doctors and hospitals. Uses the keys and owner password already saved. Touches only doctor-finder things.
set -e
D=/opt/doctor-finder
URL=https://raw.githubusercontent.com/gopuassociate-askp/bharatmed-direct-portal/70ee774e8cef48f7a9b4bc8b2c3fb35b2eba528f/_source/doctor-finder/web.mjs
[ -f "$D/keys.env" ] && grep -q '^OWNER_PASSWORD=' "$D/web.env" 2>/dev/null || { echo "Your keys or owner password were not found. Nothing changed. Please tell Claude."; exit 1; }
curl -fsSL "$URL" -o "$D/web.mjs.new"
( umask 077; { grep -E '^(GEMINI_KEY|SERPER_KEY)=' "$D/keys.env"; grep '^OWNER_PASSWORD=' "$D/web.env"; } > "$D/web.env.new" )
mv "$D/web.env.new" "$D/web.env"
chmod 644 "$D/web.mjs.new" && mv "$D/web.mjs.new" "$D/web.mjs"
docker rm -f doctor-finder-web >/dev/null 2>&1 || true
docker run -d --name doctor-finder-web --restart unless-stopped --user 1000:1000 --memory 256m --cpus 0.5 \
  -p 8787:8787 --env-file "$D/web.env" -v "$D/web.mjs":/app/web.mjs:ro -v "$D/public":/www node:22-alpine node /app/web.mjs >/dev/null
sleep 4
ok() { curl -fsS --max-time 5 "http://127.0.0.1:8787/$1" >/dev/null; }
if ok bhopal.json; then echo "Doctor list on website: ON"; else echo "Doctor list: not answering. Please tell Claude."; fi
if ok photos.json; then echo "Photo upload: ON"; else echo "Photo upload: not answering. Please tell Claude."; fi
if ok listed.json; then echo "Doctor and hospital listing: ON"; else echo "Listing: not answering. Please tell Claude."; fi
