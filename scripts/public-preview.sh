#!/usr/bin/env bash
set -euo pipefail

PORT="${PORT:-4173}"
ORIGIN="http://127.0.0.1:${PORT}"
SERVER_PID=""

cleanup() {
  if [[ -n "${SERVER_PID}" ]]; then
    kill "${SERVER_PID}" 2>/dev/null || true
  fi
}

trap cleanup EXIT INT TERM

if ! curl --silent --fail "${ORIGIN}" >/dev/null 2>&1; then
  echo "Starting Flowen on ${ORIGIN}..."
  PORT="${PORT}" HOST="127.0.0.1" node server.mjs &
  SERVER_PID=$!

  for _ in {1..20}; do
    if curl --silent --fail "${ORIGIN}" >/dev/null 2>&1; then
      break
    fi
    sleep 0.25
  done
fi

if ! curl --silent --fail "${ORIGIN}" >/dev/null 2>&1; then
  echo "Flowen did not start on ${ORIGIN}." >&2
  exit 1
fi

echo
echo "Creating a temporary public HTTPS link..."
echo "Anyone with the generated URL can open this preview."
echo "Press Ctrl+C to stop sharing."
echo

npx --yes wrangler@latest tunnel quick-start "${ORIGIN}"
