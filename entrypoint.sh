#!/bin/sh

set -e

echo "Running database migrations..."
alembic upgrade head

echo "Seeding data..."
python -m scripts.seed_data

echo "Starting FastAPI..."
exec "$@"