#!/usr/bin/env bash
# Turns on saving of the anonymous question-and-answer sessions on your server. Keeps your existing keys and owner password.
# It makes a secret key for you, shows it once on this screen, and does not send it anywhere.
set -e
D=/opt/doctor-finder
URL=https://raw.githubusercontent.com/gopuassociate-askp/bharatmed-direct-portal/6f0273515d02eb91028db8946f8d2ae77aaf2f83/_source/doctor-finder/web.mjs
[ -f "$D/web.env" ] || { echo "Your saved keys were not found. Nothing changed. Please tell Claude."; exit 1; }
curl -fsSL "$URL" -o "$D/web.mjs.new"
mkdir -p "$D/qa"; chown 1000:1000 "$D/qa"
if ! grep -q '^QA_SINK_KEY=' "$D/web.env"; then
  K=$(head -c 24 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 32)
  ( umask 077; { cat "$D/web.env"; echo "QA_SINK_KEY=$K"; echo "QA_DIR=/qa"; } > "$D/web.env.new" ); mv "$D/web.env.new" "$D/web.env"
  echo "YOUR SECRET KEY (copy it now, paste it into Vercel as QA_SINK_KEY): $K"
else echo "A key already exists. Use the same one in Vercel."; fi
chmod 644 "$D/web.mjs.new" && mv "$D/web.mjs.new" "$D/web.mjs"
docker rm -f doctor-finder-web >/dev/null 2>&1 || true
docker run -d --name doctor-finder-web --restart unless-stopped --user 1000:1000 --memory 256m --cpus 0.5 \
  -p 8787:8787 --env-file "$D/web.env" -v "$D/web.mjs":/app/web.mjs:ro -v "$D/public":/www -v "$D/qa":/qa node:22-alpine node /app/web.mjs >/dev/null
sleep 4
if curl -fsS --max-time 5 http://127.0.0.1:8787/listed.json >/dev/null; then echo "Server running. Saved sessions will appear in $D/qa/qa-sessions.jsonl"; else echo "Server not answering. Please tell Claude."; fi
