#!/bin/zsh
cd -- "$(dirname -- "$0")"
for required in node python3 pdftotext pdftoppm; do
  if ! command -v "$required" >/dev/null 2>&1; then
    echo "Missing dependency: $required. See README.md."
    read -r '?Press Enter to close.'
    exit 1
  fi
done
printf '\nOpen http://127.0.0.1:4173 in your browser. Keep this terminal open.\n\n'
node --env-file-if-exists=.env server.js
