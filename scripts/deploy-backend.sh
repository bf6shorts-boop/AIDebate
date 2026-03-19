#!/bin/zsh
set -euo pipefail

REMOTE_HOST="${REMOTE_HOST:-root@85.9.218.73}"
REMOTE_PATH="${REMOTE_PATH:-/opt/ai-debate}"

echo "Building workspace..."
npm run build

echo "Syncing files to ${REMOTE_HOST}:${REMOTE_PATH}..."
rsync -av --delete \
  --exclude node_modules \
  --exclude .next \
  --exclude dist \
  --exclude .env \
  ./ "${REMOTE_HOST}:${REMOTE_PATH}/"

echo "Installing production dependencies on remote host..."
ssh "${REMOTE_HOST}" "cd ${REMOTE_PATH} && npm install --omit=dev"

echo "Restarting service..."
ssh "${REMOTE_HOST}" "systemctl daemon-reload && systemctl enable api.service && systemctl restart api.service && systemctl status api.service --no-pager"
