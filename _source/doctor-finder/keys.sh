#!/usr/bin/env bash
# Asks for the two keys once, checks them, saves them readable by root only, and creates the short command "doctor".
set -e
DIR="${DF_DIR:-/opt/doctor-finder}"; BIN="${DF_BIN:-/usr/local/bin}"
mkdir -p "$DIR"
if [ -e "$BIN/doctor" ] && ! grep -q doctor-finder-test "$BIN/doctor"; then echo "A different command called 'doctor' already exists. Nothing changed. Please tell Claude."; exit 1; fi
echo "Paste your SERPER key and press Enter (nothing will show while you paste):"
read -rs S
echo "Got it. Now paste your GEMINI key and press Enter:"
read -rs G
S="$(printf %s "$S" | tr -d '[:space:]')"; G="$(printf %s "$G" | tr -d '[:space:]')"
echo "Got it. Checking both keys..."
c=$(printf 'header = "X-API-KEY: %s"\n' "$S" | curl -s -o /dev/null -w '%{http_code}' --max-time 20 -K - -H 'Content-Type: application/json' -d '{"q":"hospital Bhopal"}' https://google.serper.dev/search || true)
[ "$c" = 200 ] || { echo "  Serper key did not work (answer $c). Nothing saved. Run the same line again."; exit 1; }
echo "  Serper key: OK"
c=$(printf 'header = "x-goog-api-key: %s"\n' "$G" | curl -s -o /dev/null -w '%{http_code}' --max-time 20 -K - 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1' || true)
[ "$c" = 200 ] || { echo "  Gemini key did not work (answer $c). Nothing saved. Run the same line again."; exit 1; }
echo "  Gemini key: OK"
( umask 077; printf 'SERPER_KEY=%s\nGEMINI_KEY=%s\n' "$S" "$G" > "$DIR/keys.env.new" )
mv "$DIR/keys.env.new" "$DIR/keys.env"
cat > "$BIN/doctor" <<CMD
#!/bin/sh
# Runs the doctor search (doctor-finder-test) with the saved keys. Keeps a dated copy of the previous results first.
[ -f "$DIR/reverse-results.json" ] && cp "$DIR/reverse-results.json" "$DIR/reverse-results.\$(date +%Y%m%d-%H%M%S).json"
exec docker run --rm --name doctor-finder-test --memory 512m --cpus 1 --env-file "$DIR/keys.env" -v "$DIR":/work node:22-alpine node /work/reverse.mjs
CMD
chmod 755 "$BIN/doctor"
echo
echo "SAVED. You will not be asked for the keys again."
echo "From now on, to run the doctor search, just type:  doctor"
