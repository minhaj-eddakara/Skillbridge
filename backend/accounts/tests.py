from decimal import Decimal
from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import User
from applications.models import Application
from assessments.models import Assessment, AssessmentQuestion
from businesses.models import BusinessProfile
from jobs.models import Job, JobRequirement
from matching.engine import compute_match
from portfolios.models import Portfolio
from skills.models import Skill, SkillCategory
from students.models import Certificate, StudentProfile, StudentSkill


class SkillBridgeFullStackTests(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Categories & skills
        self.cat_web = SkillCategory.objects.create(name="Web Development")
        self.cat_design = SkillCategory.objects.create(name="Graphic Design")
        self.sk_react = Skill.objects.create(name="React.js", category=self.cat_web)
        self.sk_django = Skill.objects.create(name="Django", category=self.cat_web)
        self.sk_python = Skill.objects.create(name="Python", category=self.cat_web)
        self.sk_photo = Skill.objects.create(name="Adobe Photoshop", category=self.cat_design)

        # Admin user
        self.admin = User.objects.create_superuser(
            email="admin@test.local", password="StrongPassword123!", full_name="Admin User"
        )

        # Student 1: Strong web dev (React + Django + Python, verified, Kochi, portfolio)
        self.student_user = User.objects.create_user(
            email="student1@test.local",
            password="StrongPassword123!",
            full_name="Arjun Test",
            role="student",
        )
        self.student = StudentProfile.objects.create(
            user=self.student_user,
            district="Ernakulam",
            location="Kochi",
            availability="available_now",
            headline="React and Django developer",
        )
        StudentSkill.objects.create(student=self.student, skill=self.sk_react, proficiency=4, is_verified=True)
        StudentSkill.objects.create(student=self.student, skill=self.sk_django, proficiency=3, is_verified=True)
        p = Portfolio.objects.create(
            student=self.student,
            title="React Django E-Commerce App",
            description="Built a full-stack React.js and Django REST API shopping application.",
            technologies=["React.js", "Django", "REST API"],
        )
        p.skills.add(self.sk_react, self.sk_django)

        # Student 2: Graphic designer (unrelated to React/Django job)
        self.student2_user = User.objects.create_user(
            email="student2@test.local",
            password="StrongPassword123!",
            full_name="Designer Test",
            role="student",
        )
        self.student2 = StudentProfile.objects.create(
            user=self.student2_user,
            district="Kozhikode",
            location="Kozhikode",
            availability="part_time",
            headline="Photoshop artist",
        )
        StudentSkill.objects.create(student=self.student2, skill=self.sk_photo, proficiency=3)

        # Business
        self.biz_user = User.objects.create_user(
            email="biz@test.local",
            password="StrongPassword123!",
            full_name="Biz Owner",
            role="business",
        )
        self.biz = BusinessProfile.objects.create(
            user=self.biz_user,
            company_name="Kochi Tech Studio",
            district="Ernakulam",
            location="Kochi",
        )

        # Job requiring React.js + Django
        self.job = Job.objects.create(
            business=self.biz,
            category=self.cat_web,
            title="Build React.js and Django Web App",
            description="Need a full-stack web developer skilled in React.js and Django REST APIs.",
            budget=Decimal("12000.00"),
            district="Ernakulam",
            location="Kochi",
            work_mode="hybrid",
            status="open",
        )
        JobRequirement.objects.create(job=self.job, skill=self.sk_react, required_proficiency=3, is_mandatory=True)
        JobRequirement.objects.create(job=self.job, skill=self.sk_django, required_proficiency=3, is_mandatory=True)

        # Assessment
        self.assessment = Assessment.objects.create(
            skill=self.sk_python,
            title="Python Test",
            pass_percentage=70,
        )
        self.q1 = AssessmentQuestion.objects.create(
            assessment=self.assessment,
            question_text="Immutable type?",
            options=["list", "tuple"],
            correct_option_index=1,
            points=1,
            order=1,
        )
        self.q2 = AssessmentQuestion.objects.create(
            assessment=self.assessment,
            question_text="Generator keyword?",
            options=["yield", "def"],
            correct_option_index=0,
            points=1,
            order=2,
        )

    def _auth(self, user):
        self.client.force_authenticate(user=user)

    def test_register_and_login_flow(self):
        res = self.client.post(
            "/api/auth/register/",
            {
                "email": "newstudent@test.local",
                "password": "ComplexPassword!99",
                "confirm_password": "ComplexPassword!99",
                "full_name": "New Student",
                "role": "student",
                "district": "Thrissur",
            },
            format="json",
        )
        self.assertEqual(res.status_code, 201)
        self.assertIn("tokens", res.data)

        # Cannot self-register as admin
        bad = self.client.post(
            "/api/auth/register/",
            {
                "email": "hacker@test.local",
                "password": "ComplexPassword!99",
                "full_name": "Hacker",
                "role": "admin",
            },
            format="json",
        )
        self.assertEqual(bad.status_code, 400)

        login = self.client.post(
            "/api/auth/login/",
            {"email": "newstudent@test.local", "password": "ComplexPassword!99"},
            format="json",
        )
        self.assertEqual(login.status_code, 200)
        self.assertIn("access", login.data["tokens"])

    def test_role_based_permissions(self):
        # Student cannot post a job
        self._auth(self.student_user)
        res = self.client.post(
            "/api/jobs/",
            {"title": "Unauthorized", "description": "x", "budget": "1000"},
            format="json",
        )
        self.assertEqual(res.status_code, 403)

        # Student cannot view admin analytics
        res2 = self.client.get("/api/reports/admin/analytics/")
        self.assertEqual(res2.status_code, 403)

        # Admin can view analytics
        self._auth(self.admin)
        res3 = self.client.get("/api/reports/admin/analytics/")
        self.assertEqual(res3.status_code, 200)
        self.assertIn("overview", res3.data)

    def test_ai_matching_weighted_formula_and_ranking(self):
        match_strong = compute_match(self.student, self.job)
        match_weak = compute_match(self.student2, self.job)

        # Verify strong match significantly outperforms unrelated candidate
        self.assertGreater(match_strong["match_score"], 75.0)
        self.assertLess(match_weak["match_score"], 35.0)
        self.assertEqual(set(match_strong["matching_skills"]), {"React.js", "Django"})
        self.assertEqual(match_strong["missing_skills"], [])
        self.assertEqual(set(match_weak["missing_skills"]), {"React.js", "Django"})

        # Verify exact weighted formula check
        c = match_strong["components"]
        expected = round(
            c["skill_overlap"] * 0.50
            + c["proficiency"] * 0.20
            + c["portfolio_relevance"] * 0.15
            + c["availability"] * 0.10
            + c["location"] * 0.05,
            1,
        )
        self.assertAlmostEqual(match_strong["match_score"], expected, delta=0.2)

        # Verify API endpoint returns ranked jobs & candidates
        self._auth(self.student_user)
        r = self.client.get("/api/matching/recommended-jobs/")
        self.assertEqual(r.status_code, 200)
        self.assertGreaterEqual(r.data["results"][0]["match"]["match_score"], 75.0)

        self._auth(self.biz_user)
        r2 = self.client.get(f"/api/matching/recommended-students/?job_id={self.job.id}")
        self.assertEqual(r2.status_code, 200)
        self.assertEqual(r2.data["results"][0]["id"], self.student.id)

    def test_job_application_completion_and_review_workflow(self):
        # Student applies
        self._auth(self.student_user)
        app_res = self.client.post(
            "/api/applications/",
            {"job": self.job.id, "cover_letter": "Ready to start!", "proposed_budget": "11500"},
            format="json",
        )
        self.assertEqual(app_res.status_code, 201)
        app_id = app_res.data["id"]

        # Review blocked before completion
        rev_fail = self.client.post(
            "/api/reviews/",
            {"job": self.job.id, "reviewee": self.biz_user.id, "rating": 5, "comment": "Too early"},
            format="json",
        )
        self.assertEqual(rev_fail.status_code, 400)

        # Business shortlists -> accepts -> completes
        self._auth(self.biz_user)
        self.assertEqual(self.client.patch(f"/api/applications/{app_id}/", {"status": "shortlisted"}, format="json").status_code, 200)
        self.assertEqual(self.client.patch(f"/api/applications/{app_id}/", {"status": "accepted"}, format="json").status_code, 200)
        self.assertEqual(self.client.post(f"/api/jobs/{self.job.id}/complete/").status_code, 200)

        app = Application.objects.get(pk=app_id)
        self.assertEqual(app.status, "completed")

        # Now review succeeds
        rev_ok = self.client.post(
            "/api/reviews/",
            {"job": self.job.id, "reviewee": self.student_user.id, "rating": 5, "comment": "Excellent work!"},
            format="json",
        )
        self.assertEqual(rev_ok.status_code, 201)

    def test_assessment_awards_verified_skill_badge(self):
        self._auth(self.student_user)
        # Ensure answers are hidden on GET
        detail = self.client.get(f"/api/assessments/{self.assessment.id}/")
        self.assertEqual(detail.status_code, 200)
        self.assertNotIn("correct_option_index", detail.data["questions"][0])

        # Submit passing answers
        sub = self.client.post(
            f"/api/assessments/{self.assessment.id}/submit/",
            {"answers": {str(self.q1.id): 1, str(self.q2.id): 0}},
            format="json",
        )
        self.assertEqual(sub.status_code, 201)
        self.assertTrue(sub.data["badge_awarded"])
        ss = StudentSkill.objects.get(student=self.student, skill=self.sk_python)
        self.assertTrue(ss.is_verified)
        self.assertEqual(ss.verified_source, "assessment")

    def test_certificate_admin_verification(self):
        cert = Certificate.objects.create(
            student=self.student2,
            skill=self.sk_photo,
            title="Adobe Certified Associate",
            issuer="Adobe",
        )
        self._auth(self.admin)
        res = self.client.post(f"/api/students/certificates/{cert.id}/verify/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["verification_status"], "approved")
        ss = StudentSkill.objects.get(student=self.student2, skill=self.sk_photo)
        self.assertTrue(ss.is_verified)
        self.assertEqual(ss.verified_source, "certificate")

    def test_job_search_and_filters(self):
        res = self.client.get("/api/jobs/?work_mode=hybrid&district=Ernakulam&search=Django")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["count"], 1)

        res_empty = self.client.get("/api/jobs/?work_mode=remote&district=Kasaragod")
        self.assertEqual(res_empty.status_code, 200)
        self.assertEqual(res_empty.data["count"], 0)
