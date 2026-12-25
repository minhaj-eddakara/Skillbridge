# SKILLBRIDGE REST API Documentation

Base URL: `/api/`
Authentication: JWT Bearer Token (`Authorization: Bearer <access_token>`)

## Authentication (`/api/auth/`)
- `POST /register/` — Register a `student` or `business` (returns user + JWT tokens)
- `POST /login/` — Login with email and password (throttled `20/min`)
- `POST /logout/` — Blacklist refresh token
- `POST /refresh/` — Refresh access token
- `GET / PATCH /me/` — Retrieve or update authenticated user
- `POST /change-password/` — Update password
- `POST /password-reset/` & `POST /password-reset/confirm/` — Tokenized reset flow

## Students (`/api/students/`)
- `GET /` — Public student directory
- `GET /<id>/` — Public portfolio profile
- `GET / PUT / PATCH /profile/` — Own profile (supports multipart avatar upload)
- `GET /dashboard/` — Live student dashboard metrics
- `GET / POST /portfolio/` — Quick student portfolio endpoint
- `GET / POST / PATCH / DELETE /skills/` — Manage student skills
- `GET / POST / DELETE /certificates/` — Manage uploaded certificates
- `POST /certificates/<id>/verify/` & `/reject/` — Admin verification actions

## Businesses (`/api/businesses/`)
- `GET /` — Public business list
- `GET / PUT / PATCH /profile/` — Own business profile (supports multipart logo upload)
- `GET /dashboard/` — Live business dashboard metrics

## Skills (`/api/skills/`)
- `GET /categories/` — List active skill categories with live skill/job counts
- `GET / POST /` — List approved skills or suggest custom skill (pending admin approval)
- `POST /<id>/approve/` & `/reject/` — Admin moderation

## Jobs (`/api/jobs/`)
- `GET /` — Search, filter (`category`, `district`, `work_mode`, `skill`, `min_budget`, `max_budget`, `is_featured`), sort, paginate
- `POST /` — Create micro-job with `requirement_inputs` (Business/Admin)
- `GET / PUT / PATCH / DELETE /<id>/` — View/edit/delete job listing
- `POST /<id>/complete/` — Mark job and accepted applications completed
- `POST /<id>/moderate/` — Admin moderation (`open`, `flagged`, `closed`, `completed`)

## Applications (`/api/applications/`)
- `GET / POST /` — Submit application (auto-computes AI match score) or list scoped applications
- `PATCH /<id>/` — Withdraw (student) or update status (business: `under_review`, `shortlisted`, `accepted`, `rejected`, `completed`)

## AI Matching (`/api/matching/`)
- `GET /recommended-jobs/?limit=15&exclude_applied=true` — Ranked open jobs for student
- `GET /recommended-students/?job_id=<id>&limit=15` — Ranked students for business job
- `GET /score/<job_id>/?student_id=<id>` — Detailed component breakdown & explanation

## Assessments, Portfolios, Reviews, Notifications & Reports
- `/api/assessments/` (`GET /`, `GET /<id>/`, `POST /<id>/submit/`, `GET /my-results/`)
- `/api/portfolios/` (CRUD with image upload & privacy flag)
- `/api/reviews/` (Completed-job reviews, `POST /<id>/report/`, `POST /<id>/moderate/`)
- `/api/notifications/` (`GET /`, `POST /<id>/mark-read/`, `POST /mark-all-read/`, `GET /unread-count/`)
- `/api/reports/` (`POST /contact/`, `GET /public-stats/`, `GET /admin/analytics/`, `GET / PATCH /admin/users/`)
