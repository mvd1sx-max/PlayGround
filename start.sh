#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT_DIR="${PROJECT_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)}"
PROJECT_DIR="$(cd "$PROJECT_DIR" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
DIST_DIR="$PROJECT_DIR/dist"
DEPLOYMENT_OUTPUT="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}/deployment-output.json"

run_timed() {
  /usr/bin/time -p "$@"
}

[[ "$PORT" =~ ^[0-9]+$ ]] || { echo "PORT must be numeric: $PORT" >&2; exit 1; }
[[ -f package.json ]] || { echo "Missing package.json in $PROJECT_DIR" >&2; exit 1; }
[[ -f index.html && -f game.js && -f styles.css ]] || { echo "Static app source is incomplete" >&2; exit 1; }

run_timed npm ci
run_timed mkdir -p "$DIST_DIR" "$(dirname "$DEPLOYMENT_OUTPUT")"
run_timed cp index.html game.js styles.css "$DIST_DIR/"
run_timed node -e 'const fs=require("node:fs"); const path=require("node:path"); const project=path.resolve(process.argv[1]); const directory=path.resolve(process.argv[2]); fs.writeFileSync(process.argv[3], JSON.stringify({project, directory}, null, 2)+"\n");' "$PROJECT_DIR" "$DIST_DIR" "$DEPLOYMENT_OUTPUT"

printf 'Serving %s on port %s\n' "$DIST_DIR" "$PORT"
run_timed python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$DIST_DIR"
