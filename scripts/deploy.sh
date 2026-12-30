#!/bin/sh
# Called over SSH with a short-lived GHCR token on stdin.
set -eu
cd "$HOME/films"
umask 077
config=$(mktemp -d)
trap 'sudo -n rm -f "$config/config.json"; rmdir "$config"' EXIT
sudo -n docker --config "$config" login ghcr.io -u "$1" --password-stdin

printf 'IMAGE_PREFIX=ghcr.io/%s/films\nIMAGE_TAG=%s\n' "$2" "$3" > .release.next
compose() {
    sudo -n docker --config "$config" compose --env-file .env --env-file .release.next \
        -f docker-compose.yml -f docker-compose.prod.yml "$@"
}
compose pull
compose up -d --no-build
mv .release.next .release
