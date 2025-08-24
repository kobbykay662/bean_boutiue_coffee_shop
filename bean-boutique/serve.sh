#!/usr/bin/env bash
set -euo pipefail
PORT=${PORT:-8080}
DIR=$(cd "$(dirname "$0")" && pwd)
printf "Serving Bean Boutique at http://localhost:%s\n" "$PORT"
python3 -m http.server "$PORT" --directory "$DIR" | cat