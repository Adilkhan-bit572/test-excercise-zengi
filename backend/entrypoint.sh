#!/bin/sh
set -e

echo "==> Applying database migrations (alembic upgrade head)"
alembic upgrade head

echo "==> Initialising superuser (pre_start.py)"
python pre_start.py

echo "==> Starting API server"
exec fastapi run main.py --host 0.0.0.0 --port 8000
