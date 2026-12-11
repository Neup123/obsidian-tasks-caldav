FROM ckulka/baikal:nginx
COPY baikal.yaml /seed/baikal.yaml
COPY --chmod=755 10-seed-db.sh /docker-entrypoint.d/10-seed-db.sh
