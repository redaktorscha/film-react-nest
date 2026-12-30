#!/bin/sh
set -eu
set -- certonly --webroot -w /var/www/certbot --cert-name films \
    --non-interactive --agree-tos --keep-until-expiring --expand -d "${DOMAIN_URL:?}"
if [ -n "${DOMAIN_URL2:-}" ]; then
    set -- "$@" -d "$DOMAIN_URL2"
fi
if [ -n "${DOMAIN_EMAIL:-}" ]; then
    set -- "$@" --email "$DOMAIN_EMAIL" --no-eff-email
else
    set -- "$@" --register-unsafely-without-email
fi

trap 'exit 0' TERM INT
while ! certbot "$@"; do
    sleep 3600 &
    wait $!
done
while :; do
    sleep 43200 &
    wait $!
    certbot renew --quiet || echo 'Certificate renewal failed' >&2
done
