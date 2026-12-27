#!/usr/bin/env bash
# Run from a local terminal. Ctrl+C stops both development servers.
set -euo pipefail
cd "$(dirname "$0")"
python=backend/.venv/bin/python
[[ -x "$python" && -x frontend/node_modules/.bin/next ]] || {
  echo "Install the backend and frontend dependencies described in README.md first." >&2
  exit 1
}
"$python" backend/manage.py check
"$python" backend/manage.py migrate --check || {
  echo "Pending migrations. Review them with backend/.venv/bin/python backend/manage.py migrate --plan." >&2
  exit 1
}
"$python" - <<'PY'
import socket, sys
for port in (8000, 3000):
    try:
        with socket.socket() as sock:
            sock.bind(('127.0.0.1', port))
    except OSError as exc:
        sys.exit(f'Cannot use 127.0.0.1:{port} ({exc}). Check port availability and run from a local terminal.')
PY
api=http://127.0.0.1:8000/api
site=http://127.0.0.1:3000
pids=()
cleanup() {
  for pid in "${pids[@]}"; do kill -TERM "$pid" 2>/dev/null || true; done
  for pid in "${pids[@]}"; do wait "$pid" 2>/dev/null || true; done
}
trap cleanup EXIT
trap 'exit 130' INT TERM
"$python" backend/manage.py runserver 127.0.0.1:8000 --noreload &
pids+=("$!")
(
  cd frontend
  export NEXT_PUBLIC_API_URL="$api" NEXT_TELEMETRY_DISABLED=1
  exec node_modules/.bin/next dev --hostname 127.0.0.1 --port 3000
) &
pids+=("$!")
for url in "$api/homepage/" "$api/account/" "$site/" "$site/member"; do
  deadline=$((SECONDS+90))
  while true; do
    status=$(curl --noproxy '*' -s -o /dev/null --max-time 15 -w '%{http_code}' "$url") || status=000
    case "$status" in
      200) break ;;
      000|503) ;; # Server still starting
      *) echo "Startup failed: GET $url returned HTTP $status. Check the server log above." >&2; exit 1 ;;
    esac
    for pid in "${pids[@]}"; do
      kill -0 "$pid" 2>/dev/null || { echo "Server stopped. Check the log above." >&2; exit 1; }
    done
    if (( SECONDS >= deadline )); then echo "Timed out waiting for $url" >&2; exit 1; fi
    sleep 1
  done
done
printf 'Baldr ready: %s/   %s/en   http://127.0.0.1:8000/admin/\nCtrl+C stops both servers.\n' "$site" "$site"
if command -v google-chrome >/dev/null; then
  google-chrome --new-tab "$site/" >/dev/null 2>&1 &
elif command -v open >/dev/null; then
  open -a 'Google Chrome' "$site/" || true
fi
wait -n "${pids[@]}"
