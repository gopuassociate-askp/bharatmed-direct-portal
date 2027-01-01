#!/usr/bin/env bash
# Runs a small trial (100 doctors, one per hospital) of the practice-phone lookup. Uses your saved search key only. Changes nothing on the website.
set -e
D=/opt/doctor-finder
BASE=https://raw.githubusercontent.com/gopuassociate-askp/bharatmed-direct-portal/01f7a0d1491d2c682740287b6e75250c58cfccb1
[ -f "$D/web.env" ] && grep -q '^SERPER_KEY=' "$D/web.env" || { echo "Your search key was not found. Nothing was run. Please tell Claude."; exit 1; }
mkdir -p "$D/pilot/in" "$D/pilot/out"; chown -R 1000:1000 "$D/pilot"
curl -fsSL "$BASE/india/doctors.json" -o "$D/pilot/in/doctors.json"
curl -fsSL "$BASE/_source/doctor-finder/phone-pilot.mjs" -o "$D/pilot/phone-pilot.mjs"
grep '^SERPER_KEY=' "$D/web.env" > "$D/pilot/serper.env"; chmod 600 "$D/pilot/serper.env"
echo "Running 100 lookups, about 3 minutes. Please wait..."
docker run --rm --user 1000:1000 --env-file "$D/pilot/serper.env" -e PILOT_N=100 -v "$D/pilot/in":/data:ro -v "$D/pilot/out":/out -v "$D/pilot/phone-pilot.mjs":/app/phone-pilot.mjs:ro node:22-alpine node /app/phone-pilot.mjs
rm -f "$D/pilot/serper.env"
