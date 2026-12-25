#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
PROJECT_DIR="$PWD"
PORT="${PORT:-3000}"
export PORT

/usr/bin/time -p npm install --no-audit --no-fund
if [[ ! -f dist/index.html ]]; then
  /usr/bin/time -p npm run build
fi

mkdir -p "${OPENCODE_WEB_DIR:?}/"
export PROJECT_DIR
/usr/bin/time -p node -e 'const fs=require("fs"); fs.writeFileSync(process.env.OPENCODE_WEB_DIR+"/deployment-output.json", JSON.stringify({project:process.env.PROJECT_DIR,directory:process.env.PROJECT_DIR+"/dist"}))'

exec /usr/bin/time -p node startup.js
