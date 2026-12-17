#!/usr/bin/env bash
# Turns on: automatic cross-check of found doctors, the public doctor list for the website, and a daily re-check. Touches only doctor-finder things.
set -e
D=/opt/doctor-finder
BASE=https://raw.githubusercontent.com/gopuassociate-askp/bharatmed-direct-portal/d621d18bc55abe9634dc440e4bd5bea5ece4be03/_source/doctor-finder
[ -f "$D/keys.env" ] || { echo "Your keys are not saved. Nothing changed. Please tell Claude."; exit 1; }
if [ -e /usr/local/bin/doctor ] && ! grep -q doctor-finder-test /usr/local/bin/doctor; then echo "A different command called 'doctor' already exists. Nothing changed. Please tell Claude."; exit 1; fi
for f in db.mjs verify.mjs bhopal.json; do curl -fsSL "$BASE/$f" -o "$D/$f.new"; done
for f in db.mjs verify.mjs bhopal.json; do mv "$D/$f.new" "$D/$f"; done
cat > /usr/local/bin/doctor <<'CMD'
#!/bin/sh
# doctor        = search for doctors (doctor-finder-test), save them, cross-check them, update the website list
# doctor check  = only cross-check whatever is new or due, and update the website list
D=/opt/doctor-finder
run() { n=$1; shift; docker run --rm --name "$n" --memory 512m --cpus 1 --env-file "$D/keys.env" -v "$D":/work node:22-alpine node --no-warnings "$@"; }
if [ "$1" != check ]; then
  if [ -f "$D/reverse-results.json" ]; then cp -p "$D/reverse-results.json" "$D/reverse-results.$(date +%Y%m%d-%H%M%S).json" || exit 1; fi
  run doctor-finder-test /work/reverse.mjs || exit 1
  run doctor-finder-db /work/db.mjs || exit 1
fi
run doctor-finder-check /work/verify.mjs
CMD
chmod 755 /usr/local/bin/doctor
/usr/local/bin/doctor check
docker rm -f doctor-finder-web >/dev/null 2>&1 || true
if docker run -d --name doctor-finder-web --restart unless-stopped --memory 64m --cpus 0.25 -p 8787:8787 -v "$D/public":/www:ro busybox httpd -f -p 8787 -h /www >/dev/null; then
  sleep 2
  if curl -fsS --max-time 5 http://127.0.0.1:8787/bhopal.json >/dev/null; then echo "List for the website: ON"; else echo "List for the website: not answering. Please tell Claude."; fi
else
  echo "List for the website: could not start. Please tell Claude."
fi
if [ -d /etc/cron.d ] && { command -v cron >/dev/null || command -v crond >/dev/null; }; then
  echo '30 3 * * * root /usr/local/bin/doctor check >> /opt/doctor-finder/daily.log 2>&1' > /etc/cron.d/doctor-finder
  echo "Daily automatic check: ON"
else
  echo "Daily automatic check: could not switch on. Please tell Claude."
fi
