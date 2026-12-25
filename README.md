# SKILLBRIDGE

**Connecting Skills. Creating Opportunities.**

AI-Powered Youth Employment and Micro-Job Marketplace built for students, unemployed youth, freelancers, and small businesses across Kerala, India.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS v4, React Router v7, Axios, Lucide React, Chart.js (`react-chartjs-2`)
- **Backend:** Python 3.13, Django 5.2, Django REST Framework, SimpleJWT, django-filter, django-cors-headers, Pillow
- **Database:** MySQL (via `PyMySQL` + `DB_ENGINE=mysql`) with SQLite zero-setup default for local dev
- **AI Matching:** `scikit-learn` TF-IDF vectorization + cosine similarity combined with weighted multi-factor scoring

## AI Matching Formula

```
Match Score = (S × 0.50) + (P × 0.20) + (V × 0.15) + (A × 0.10) + (L × 0.05)
```

| Factor | Weight | Description |
|---|---|---|
| Skill Overlap (`S`) | 50% | Mandatory/optional required skill coverage blended with TF-IDF semantic affinity |
| Skill Proficiency (`P`) | 20% | Compares student proficiency vs required level with bonus for independently verified skills |
| Portfolio Relevance (`V`) | 15% | TF-IDF cosine similarity across job text & student portfolio + linked skill tags |
| Availability (`A`) | 10% | Availability compatibility score |
| Location / Work-Mode (`L`) | 5% | Remote = 100%, Hybrid/On-Site district and state match |

No sensitive personal characteristics are ever accessed or used in matching.

## Quick Start

### 1. Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
# Optional: copy ..\.env.example to .env and set DB_ENGINE=mysql for MySQL
python manage.py migrate
python manage.py seed_demo_data
python manage.py runserver 8000
```

Create a development admin account (never hardcode credentials):

```powershell
$env:DEV_ADMIN_EMAIL="admin@skillbridge.local"
$env:DEV_ADMIN_PASSWORD="YourStrongDevPassword123!"
python manage.py create_dev_admin
```

### 2. Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173`. Vite proxies `/api` and `/media` to `http://127.0.0.1:8000`.

### 3. Demo Accounts (Development Only)

All seeded demo accounts use the password from `DEMO_USER_PASSWORD` (default when seeding locally: `SkillBridgeDemo@2026`). Every seeded business, story, review, and listing is clearly labelled as **DEMO**.

- **Student demo:** `arjun.nair@demo.skillbridge.local`
- **Business demo:** `malabar.roast@demo.skillbridge.local`
- **Admin demo:** Created via `create_dev_admin` using environment variables

## Running Tests

```powershell
cd backend
.\.venv\Scripts\python.exe manage.py test accounts --verbosity=2
```

## Documentation

- [Database Schema](documentation/database-schema.md)
- [API Documentation](documentation/api-documentation.md)
- [Setup & Deployment Guide](documentation/setup-guide.md)

## Deployment

- **Frontend:** Vercel (`frontend/vercel.json` included). Set `VITE_API_BASE_URL` to your deployed backend `/api` URL.
- **Backend:** Render or equivalent (`backend/Procfile` included). Set `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `DB_ENGINE=mysql`, and MySQL credentials.
