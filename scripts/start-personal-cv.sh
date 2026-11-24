#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
if (( EUID != 0 )); then
    exec sudo -- bash "$SCRIPT_DIR/start-personal-cv.sh" "$@"
fi
exec 9>/run/lock/personal-cv-start.lock
flock -n 9 || { echo "Personal CV deployment is already running." >&2; exit 1; }
exec python3 "$SCRIPT_DIR/start-personal-cv.py" "$@"
