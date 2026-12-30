#!/bin/sh
set -eu
conf=/etc/nginx/conf.d/default.conf
cert=/etc/letsencrypt/live/films/fullchain.pem

enable_tls() {
    envsubst '${DOMAIN_URL} ${DOMAIN_URL2}' < /etc/nginx/films/https.conf > "$conf"
    nginx -t
}

cp /etc/nginx/films/http.conf "$conf"
if [ -n "${DOMAIN_URL:-}" ]; then
    export DOMAIN_URL2="${DOMAIN_URL2:-_}"
    current=""
    if [ -s "$cert" ]; then
        enable_tls
        current=$(sha256sum "$cert")
    fi
    # Certbot updates the live symlinks after issuing or renewing a certificate.
    (
        while sleep 30; do
            [ -s "$cert" ] || continue
            next=$(sha256sum "$cert")
            if [ "$next" != "$current" ] && enable_tls && nginx -s reload; then
                current=$next
            fi
        done
    ) &
fi
exec nginx -g 'daemon off;'
