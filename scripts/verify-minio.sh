#!/usr/bin/env bash
set -euo pipefail

bucket="${S3_BUCKET:-alfa-evidence}"
endpoint="${S3_ENDPOINT:-http://localhost:9000}"
access_key="${S3_ACCESS_KEY:-alfa}"
secret_key="${S3_SECRET_KEY:-alfa-minio}"

if command -v aws >/dev/null 2>&1; then
  AWS_ACCESS_KEY_ID="$access_key" AWS_SECRET_ACCESS_KEY="$secret_key" \
    aws s3 ls --endpoint-url "$endpoint" "s3://$bucket"
  exit 0
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "aws CLI or docker is required to verify MinIO." >&2
  exit 1
fi

project_name="${COMPOSE_PROJECT_NAME:-alfa}"
network="${project_name}_default"

docker run --rm --network "$network" \
  -e "MC_HOST_local=http://${access_key}:${secret_key}@minio:9000" \
  minio/mc ls "local/${bucket}"
