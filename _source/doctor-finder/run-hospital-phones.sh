#!/usr/bin/env bash
# Looks up the main phone number for hospitals that have none yet (about 420 searches). Uses your saved search key only. Changes nothing on the website.
set -e
D=/opt/doctor-finder
BASE=https://raw.githubusercontent.com/gopuassociate-askp/bharatmed-direct-portal/2b5c2a75ed936bc772f8a6102a3d3d1c21039e0b
[ -f "$D/web.env" ] && grep -q '^SERPER_KEY=' "$D/web.env" || { echo "Your search key was not found. Nothing was run. Please tell Claude."; exit 1; }
mkdir -p "$D/pilot/in" "$D/pilot/out"; chown -R 1000:1000 "$D/pilot"
curl -fsSL "$BASE/india/doctors.json" -o "$D/pilot/in/doctors.json"
curl -fsSL "$BASE/_source/doctor-finder/hospital-phone-job.mjs" -o "$D/pilot/hospital-phone-job.mjs"
grep '^SERPER_KEY=' "$D/web.env" > "$D/pilot/serper.env"; chmod 600 "$D/pilot/serper.env"
echo "Running about 420 lookups, about 9 minutes. Please wait and keep this window open..."
docker run --rm --user 1000:1000 --env-file "$D/pilot/serper.env" -v "$D/pilot/in":/data:ro -v "$D/pilot/out":/out -v "$D/pilot/hospital-phone-job.mjs":/app/job.mjs:ro node:22-alpine node /app/job.mjs > "$D/pilot/out/hospital-phones.txt"
rm -f "$D/pilot/serper.env"
head -2 "$D/pilot/out/hospital-phones.txt"
echo "The full list is in /opt/doctor-finder/pilot/out/hospital-phones.txt. To see it here: cat /opt/doctor-finder/pilot/out/hospital-phones.txt"
