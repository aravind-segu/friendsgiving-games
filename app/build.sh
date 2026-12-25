#!/usr/bin/env bash
# Builds the React site and assembles the deployable Databricks App in ./deploy
set -euo pipefail
cd "$(dirname "$0")"
(cd web && npm run build)
rm -rf deploy && mkdir -p deploy
cp app.py app.yaml requirements.txt deploy/
cp -r web/dist deploy/static
echo "Built ./deploy"
