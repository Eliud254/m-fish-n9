#!/bin/sh
set -e

# Wait for PostgreSQL when DATABASE_URL points to postgres
if echo "${DATABASE_URL:-}" | grep -qi "^postgres"; then
  echo "Waiting for PostgreSQL..."
  python - <<'EOF'
import os, time, sys
import psycopg2

url = os.environ["DATABASE_URL"]
for i in range(30):
    try:
        conn = psycopg2.connect(url)
        conn.close()
        print("PostgreSQL is ready.")
        sys.exit(0)
    except Exception as exc:
        print(f"Waiting for DB ({i+1}/30): {exc}")
        time.sleep(2)
sys.exit(1)
EOF
fi

echo "Applying database migrations..."
python manage.py migrate --noinput

if [ "${AUTO_SEED:-false}" = "true" ]; then
  echo "Checking whether initial seed data is needed..."
  python - <<'EOF'
import os, django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "mfish_backend.settings")
django.setup()
from api.models import Product
if Product.objects.count() == 0:
    from django.core.management import call_command
    print("Seeding initial M-Fish data...")
    call_command("seed_data")
else:
    print(f"Database already seeded ({Product.objects.count()} products).")
EOF
fi

echo "Collecting static files..."
python manage.py collectstatic --noinput

exec "$@"
