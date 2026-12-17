#!/usr/bin/env bash
# Creates the doctor database from the results already on the server, and makes the "doctor" command save into it.
set -e
D=/opt/doctor-finder
BASE=https://raw.githubusercontent.com/gopuassociate-askp/bharatmed-direct-portal/81039e958a7a5c3d6767498a2a017d709e70f8f8/_source/doctor-finder
if [ -e /usr/local/bin/doctor ] && ! grep -q doctor-finder-test /usr/local/bin/doctor; then echo "A different command called 'doctor' already exists. Nothing changed. Please tell Claude."; exit 1; fi
mkdir -p "$D"
if [ ! -f "$D/keys.env" ]; then
  k="$(curl -fsSL "$BASE/keys.sh")"
  bash -c "$k"
fi
curl -fsSL "$BASE/db.mjs" -o "$D/db.mjs"
docker run --rm --name doctor-finder-db --memory 256m --cpus 1 --network none -v "$D":/work node:22-alpine node --no-warnings /work/db.mjs
cat > /usr/local/bin/doctor <<'CMD'
#!/bin/sh
# Runs the doctor search (doctor-finder-test) with the saved keys, then saves what it found into the database.
D=/opt/doctor-finder
[ -f "$D/keys.env" ] || { echo "Your keys are not saved yet. Please tell Claude."; exit 1; }
if [ -f "$D/reverse-results.json" ]; then cp -p "$D/reverse-results.json" "$D/reverse-results.$(date +%Y%m%d-%H%M%S).json" || exit 1; fi
docker run --rm --name doctor-finder-test --memory 512m --cpus 1 --env-file "$D/keys.env" -v "$D":/work node:22-alpine node /work/reverse.mjs || exit 1
exec docker run --rm --name doctor-finder-db --memory 256m --cpus 1 --network none -v "$D":/work node:22-alpine node --no-warnings /work/db.mjs
CMD
chmod 755 /usr/local/bin/doctor
if [ -f "$D/keys.env" ]; then echo "Your keys: saved"; else echo "Your keys: NOT saved yet"; fi
