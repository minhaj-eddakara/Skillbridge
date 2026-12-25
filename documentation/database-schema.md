# SKILLBRIDGE Database Schema

All tables use Django ORM migrations and are compatible with MySQL (`utf8mb4`, `STRICT_TRANS_TABLES`) and SQLite.

## Tables

| Table | Model | Purpose |
|---|---|---|
| `sb_users` | `accounts.User` | Custom user model with email login and role (`student`, `business`, `admin`) |
| `sb_student_profiles` | `students.StudentProfile` | Education, institution, district, availability, rate, social links, privacy toggle |
| `sb_business_profiles` | `businesses.BusinessProfile` | Company details, industry, district, contact info, verification status |
| `sb_skill_categories` | `skills.SkillCategory` | Normalized categories (15 seeded) |
| `sb_skills` | `skills.Skill` | Approved skills + user-suggested custom skills pending admin approval |
| `sb_student_skills` | `students.StudentSkill` | Proficiency (1–4), experience, self-declared vs verified (`assessment` / `certificate`) |
| `sb_certificates` | `students.Certificate` | Uploaded certificates with admin verification workflow (`pending`/`approved`/`rejected`) |
| `sb_jobs` | `jobs.Job` | Micro-job listings with budget, work mode, Kerala district, deadline, status |
| `sb_job_requirements` | `jobs.JobRequirement` | Unique `(job, skill)` required proficiency & mandatory flag |
| `sb_applications` | `applications.Application` | Unique `(job, student)` application lifecycle + persisted AI `match_score` snapshot |
| `sb_portfolios` | `portfolios.Portfolio` | Student projects, images, URLs, technologies JSON, M2M skills, public/private toggle |
| `sb_assessments` | `assessments.Assessment` | Skill verification tests with pass percentage and duration |
| `sb_assessment_questions` | `assessments.AssessmentQuestion` | Multiple-choice questions (correct index hidden on public GET) |
| `sb_assessment_results` | `assessments.AssessmentResult` | Graded attempts; passing auto-awards verified `StudentSkill` badge |
| `sb_reviews` | `reviews.Review` | 1–5 star ratings strictly restricted to completed job participants |
| `sb_notifications` | `notifications.Notification` | In-app notifications with read state and target links |
| `sb_reports` | `reports.Report` | Moderation reports for jobs, reviews, users, certificates |
| `sb_contact_messages` | `reports.ContactMessage` | Persistent Contact Us submissions |

## Integrity & Indexing

- Unique constraints on `email`, `(student, skill)`, `(job, skill)`, `(job, student)`, and `(job, reviewer, reviewee)`.
- Composite indexes on `(role, is_active)`, `(status, work_mode)`, `(category, status)`, `(student, status)`, `(job, status)`, `(user, is_read)`.
- Timestamps (`created_at`, `updated_at`) across core models.
