#!/usr/bin/env bash
# Sets a new owner password for the admin page. You type it on this screen; it is never shown or sent anywhere.
set -e
D=/opt/doctor-finder
[ -f "$D/web.env" ] || { echo "Your saved keys were not found. Nothing changed."; exit 1; }
read -r -s -p "New owner password (at least 12 characters): " P1 </dev/tty; echo
read -r -s -p "Type it again: " P2 </dev/tty; echo
[ "$P1" = "$P2" ] || { echo "The two did not match. Nothing changed."; exit 1; }
[ "${#P1}" -ge 12 ] || { echo "Too short. Nothing changed."; exit 1; }
case "$P1" in *[\'\"\$\\\`\ ]*) echo "Please avoid spaces, quotes, dollar signs and backslashes. Nothing changed."; exit 1;; esac
( umask 077; { grep -v '^OWNER_PASSWORD=' "$D/web.env"; printf 'OWNER_PASSWORD=%s\n' "$P1"; } > "$D/web.env.new" ); mv "$D/web.env.new" "$D/web.env"
docker rm -f doctor-finder-web >/dev/null 2>&1 || true
docker run -d --name doctor-finder-web --restart unless-stopped --user 1000:1000 --memory 256m --cpus 0.5 \
  -p 8787:8787 --env-file "$D/web.env" -v "$D/web.mjs":/app/web.mjs:ro -v "$D/public":/www -v "$D/qa":/qa node:22-alpine node /app/web.mjs >/dev/null
sleep 4
if curl -fsS --max-time 5 http://127.0.0.1:8787/listed.json >/dev/null; then echo "Done. The new owner password is active."; else echo "Server not answering. Please tell Claude."; fi
