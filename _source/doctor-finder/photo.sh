#!/usr/bin/env bash
# Turns on photo upload for the website. Touches only doctor-finder things.
set -e
D=/opt/doctor-finder
URL=https://raw.githubusercontent.com/gopuassociate-askp/bharatmed-direct-portal/275f2cb3535c34584de2bec8ff15674ba6cc281c/_source/doctor-finder/web.mjs
[ -f "$D/keys.env" ] || { echo "Your keys are not saved. Nothing changed. Please tell Claude."; exit 1; }
echo "Make up an OWNER PASSWORD for yourself, at least 8 characters. Use one you do not use anywhere else."
echo "Type it and press Enter (nothing will show while you type):"
read -rs P1
echo "Type the same password once more and press Enter:"
read -rs P2
[ "$P1" = "$P2" ] || { echo "The two were not the same. Nothing changed. Run the same line again."; exit 1; }
[ "${#P1}" -ge 8 ] || { echo "That is shorter than 8 characters. Nothing changed. Run the same line again."; exit 1; }
curl -fsSL "$URL" -o "$D/web.mjs.new" && mv "$D/web.mjs.new" "$D/web.mjs"
chmod 644 "$D/web.mjs"
( umask 077; { grep '^GEMINI_KEY=' "$D/keys.env"; printf 'OWNER_PASSWORD=%s\n' "$P1"; } > "$D/web.env.new" )
mv "$D/web.env.new" "$D/web.env"
mkdir -p "$D/public"
chown 1000:1000 "$D/public"
chmod 755 "$D/public"
docker rm -f doctor-finder-web >/dev/null 2>&1 || true
docker run -d --name doctor-finder-web --restart unless-stopped --user 1000:1000 --memory 256m --cpus 0.5 \
  -p 8787:8787 --env-file "$D/web.env" -v "$D/web.mjs":/app/web.mjs:ro -v "$D/public":/www node:22-alpine node /app/web.mjs >/dev/null
sleep 4
if curl -fsS --max-time 5 http://127.0.0.1:8787/bhopal.json >/dev/null; then echo "Doctor list on website: ON"; else echo "Doctor list: not answering. Please tell Claude."; fi
if curl -fsS --max-time 5 http://127.0.0.1:8787/photos.json >/dev/null; then echo "Photo upload: ON"; else echo "Photo upload: not answering. Please tell Claude."; fi
