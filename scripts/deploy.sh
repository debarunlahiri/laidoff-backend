#!/usr/bin/env bash
# Runs only on Lightsail, after GitHub Actions uploads the tested source archive.
set -euo pipefail
umask 077

# Non-interactive SSH does not normally load nvm.
if [ -s "$HOME/.nvm/nvm.sh" ]; then
    source "$HOME/.nvm/nvm.sh"
    nvm use 22 >/dev/null
fi

APP_DIR="$HOME/laidoff-backend"
RELEASE_ID="${1:?Usage: deploy.sh <commit-run-attempt>}"
APP_NAME="laidoff-backend"

if [[ ! "$RELEASE_ID" =~ ^[a-f0-9]{40}-[0-9]+-[0-9]+$ ]]; then
    echo "Invalid release ID" >&2
    exit 1
fi

for command in node npm pm2 curl tar flock; do
    command -v "$command" >/dev/null || { echo "Missing server command: $command" >&2; exit 1; }
done

mkdir -p "$APP_DIR/releases"
exec 9>"$APP_DIR/.deploy.lock"
flock -w 600 9

ARCHIVE="$APP_DIR/incoming/$RELEASE_ID.tar.gz"
RELEASE_DIR="$APP_DIR/releases/$RELEASE_ID"
PREVIOUS=""

[ -f "$APP_DIR/.env" ] || { echo "Create $APP_DIR/.env before deploying" >&2; exit 1; }
[ -f "$ARCHIVE" ] || { echo "Release archive missing: $ARCHIVE" >&2; exit 1; }
[ ! -e "$RELEASE_DIR" ] || { echo "Release already exists: $RELEASE_DIR" >&2; exit 1; }
if [ -e "$APP_DIR/current" ] && [ ! -L "$APP_DIR/current" ]; then
    echo "$APP_DIR/current must be a symlink" >&2
    exit 1
fi
if [ -L "$APP_DIR/current" ]; then
    PREVIOUS="$(readlink -f "$APP_DIR/current")"
    [ -f "$PREVIOUS/deploy/ecosystem.config.js" ] || { echo "Previous release is incomplete" >&2; exit 1; }
elif pm2 describe "$APP_NAME" >/dev/null 2>&1; then
    echo "An existing unmanaged $APP_NAME process exists. Follow the first-deployment instructions in deploy/README.md" >&2
    exit 1
fi

mkdir "$RELEASE_DIR"
tar -xzf "$ARCHIVE" -C "$RELEASE_DIR"
ln -s "$APP_DIR/.env" "$RELEASE_DIR/.env"

# Keep default relative runtime paths stable across releases. Absolute paths in
# .env continue to work and must be writable by the same deployment user.
for directory in uploads private-uploads .log-outbox; do
    mkdir -p "$APP_DIR/$directory"
    ln -s "$APP_DIR/$directory" "$RELEASE_DIR/$directory"
done
if [ -f "$APP_DIR/serviceAccountKey.json" ]; then
    ln -s "$APP_DIR/serviceAccountKey.json" "$RELEASE_DIR/serviceAccountKey.json"
fi

cd "$RELEASE_DIR"
node -e 'if (Number(process.versions.node.split(".")[0]) < 22) process.exit(1)'
NODE_OPTIONS="--max-old-space-size=384" npm ci --omit=dev --no-audit --no-fund

# Read only the port from .env; never source it as shell code or print secrets.
PORT_TO_CHECK="$(node --env-file=.env -e '
  const port = Number(process.env.PORT || 9090);
  if (port !== 9090) {
    console.error("Laidoff must use PORT=9090 on the shared Lightsail server");
    process.exit(1);
  }
  process.stdout.write(String(port));
')"

# Failed installs/migrations leave the old process and release untouched.
# Applied database migrations are not reverted by application rollback.
NODE_ENV=production npm run db:migrate

activate() {
    ln -sfnT "$1" "$APP_DIR/current.next" || return
    mv -Tf "$APP_DIR/current.next" "$APP_DIR/current" || return
    pm2 startOrRestart "$1/deploy/ecosystem.config.js" --only "$APP_NAME" --update-env
}

ready() {
    local attempt
    for attempt in {1..20}; do
        if curl --fail --silent --show-error --max-time 3 \
            "http://127.0.0.1:$PORT_TO_CHECK/ready" >/dev/null 2>&1; then
            return 0
        fi
        sleep 3
    done
    return 1
}

if activate "$RELEASE_DIR" && ready; then
    pm2 save
    rm -f "$ARCHIVE"
    echo "Deployed $RELEASE_ID: API and database are ready"
    exit 0
fi

echo "Deployment failed; restoring the previous application release" >&2
if [ -n "$PREVIOUS" ]; then
    if activate "$PREVIOUS" && ready; then
        pm2 save
        echo "Previous application restored; database migrations remain applied" >&2
    else
        echo "Rollback needs attention. Check pm2 logs $APP_NAME" >&2
    fi
else
    pm2 stop "$APP_NAME" || true
    rm -f "$APP_DIR/current"
    echo "No previous managed release exists. Check pm2 logs $APP_NAME and redeploy a corrected commit" >&2
fi
exit 1
