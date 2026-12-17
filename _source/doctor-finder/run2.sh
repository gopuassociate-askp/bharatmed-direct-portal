#!/usr/bin/env bash
# Reverse search test. Writes only inside /opt/doctor-finder and runs in a temporary container that removes itself.
set -e
BASE=https://raw.githubusercontent.com/gopuassociate-askp/bharatmed-direct-portal/cb8bb80e73ff1069ac946f16a8396e5a6afdbaef/_source/doctor-finder
mkdir -p /opt/doctor-finder
curl -fsSL "$BASE/reverse.mjs" -o /opt/doctor-finder/reverse.mjs
curl -fsSL "$BASE/bhopal.json" -o /opt/doctor-finder/bhopal.json
echo
echo "Paste your SERPER key and press Enter (nothing will show while you paste):"
read -rs SERPER_KEY
echo "Got it. Now paste your GEMINI key and press Enter:"
read -rs GEMINI_KEY
echo "Got it."
export SERPER_KEY="$(printf %s "$SERPER_KEY" | tr -d '[:space:]')" GEMINI_KEY="$(printf %s "$GEMINI_KEY" | tr -d '[:space:]')"
docker run --rm --name doctor-finder-test --memory 512m --cpus 1 -e SERPER_KEY -e GEMINI_KEY -v /opt/doctor-finder:/work node:22-alpine node /work/reverse.mjs
