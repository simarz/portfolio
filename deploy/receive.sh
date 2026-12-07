#!/usr/bin/env bash
#
# Installs a site bundle sent by the GitHub Actions deploy (.github/workflows/deploy.yml).
# Installed once at /usr/local/sbin/portfolio-receive (root-owned); the deploy key's
# authorized_keys entry forces this script, so that key can do nothing else.
#
# Reads a .tar.gz on stdin containing: portfolio-backend, static/, portfolio.service, Caddyfile.

set -euo pipefail

APP_DIR=/opt/portfolio
SERVICE_USER=portfolio

[ "$(uname -m)" = x86_64 ] || { echo "server is $(uname -m), but the deploy builds for x86_64" >&2; exit 1; }

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
tar -xz -C "$work" --no-same-owner
for f in portfolio-backend static/index.html portfolio.service Caddyfile; do
  [ -e "$work/$f" ] || { echo "bundle is missing $f" >&2; exit 1; }
done

# Check the new Caddyfile before changing anything, so a bad one can't take the site down.
caddy validate --config "$work/Caddyfile" --adapter caddyfile

echo "==> Installing"
cp "$APP_DIR/portfolio-backend" "$APP_DIR/portfolio-backend.prev"
# Replace the binary with mv: cp over a running executable fails with "Text file busy".
install -m 755 "$work/portfolio-backend" "$APP_DIR/portfolio-backend.new"
mv -f "$APP_DIR/portfolio-backend.new" "$APP_DIR/portfolio-backend"
rsync -a --delete "$work/static/" "$APP_DIR/static/"
chown -R "$SERVICE_USER:$SERVICE_USER" "$APP_DIR"
cp "$work/portfolio.service" /etc/systemd/system/portfolio.service
cp "$work/Caddyfile" /etc/caddy/Caddyfile
systemctl daemon-reload
systemctl restart portfolio
systemctl reload caddy

echo "==> Health check"
for _ in $(seq 15); do
  if curl -fsS http://127.0.0.1:8080/api/health >/dev/null; then
    echo "==> Deployed"
    exit 0
  fi
  sleep 1
done
echo "health check failed; putting the previous server binary back" >&2
mv -f "$APP_DIR/portfolio-backend.prev" "$APP_DIR/portfolio-backend"
systemctl restart portfolio
exit 1
