# SKILLBRIDGE Setup & Deployment Guide

## Prerequisites
- Python 3.11+ (tested on Python 3.13.7)
- Node.js 18+ (tested on Node v26.14.0)
- MySQL Server 8.0+ (optional for local dev; SQLite works out of the box when `DB_ENGINE=sqlite`)

## Switching to MySQL

1. Create a database and user in MySQL:
   ```sql
   CREATE DATABASE skillbridge_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'skillbridge_user'@'localhost' IDENTIFIED BY 'STRONG_PASSWORD';
   GRANT ALL PRIVILEGES ON skillbridge_db.* TO 'skillbridge_user'@'localhost';
   FLUSH PRIVILEGES;
   ```
2. Copy `.env.example` to `backend/.env` and update:
   ```env
   DB_ENGINE=mysql
   DB_NAME=skillbridge_db
   DB_USER=skillbridge_user
   DB_PASSWORD=STRONG_PASSWORD
   DB_HOST=127.0.0.1
   DB_PORT=3306
   ```
3. Run migrations and seed demo data:
   ```powershell
   python manage.py migrate
   python manage.py seed_demo_data
   ```

## Local Environment Note

During automated verification in this environment, MySQL Server was not installed locally, so migrations, demo seeding, and the automated test suite were executed against SQLite (`DB_ENGINE=sqlite`). All Django models, `PyMySQL` configuration, and strict MySQL settings (`utf8mb4`, `STRICT_TRANS_TABLES`) are wired and ready for MySQL.

## Deployment Checklist

### Backend (Render / Railway)
- Set root directory to `backend`
- Build command: `pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate`
- Start command: `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 2`
- Set env vars: `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `DB_ENGINE=mysql`, MySQL connection vars

### Frontend (Vercel)
- Set root directory to `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Set env var: `VITE_API_BASE_URL=https://your-backend-domain/api`
- `frontend/vercel.json` handles SPA client-side route rewrites.
