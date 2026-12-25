from datetime import timedelta
from django.db.models import Count
from django.db.models.functions import TruncMonth
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from accounts.permissions import IsAdminRole
from accounts.serializers import UserSerializer
from applications.models import Application
from businesses.models import BusinessProfile
from jobs.models import Job, JobRequirement
from reviews.models import Review
from skills.models import Skill, SkillCategory
from students.models import Certificate, StudentProfile, StudentSkill
from .models import ContactMessage, Report
from .serializers import ContactMessageSerializer, ReportSerializer


class ReportViewSet(viewsets.ModelViewSet):
    serializer_class = ReportSerializer
    filterset_fields = ["target_type", "status"]
    ordering = ["-created_at"]

    def get_queryset(self):
        qs = Report.objects.select_related("reporter", "resolved_by")
        if self.request.user.role == "admin" or self.request.user.is_staff:
            return qs
        return qs.filter(reporter=self.request.user)

    def get_permissions(self):
        if self.action in ["create", "list", "retrieve"]:
            return [permissions.IsAuthenticated()]
        return [IsAdminRole()]

    def perform_create(self, serializer):
        serializer.save(reporter=self.request.user)

    def perform_update(self, serializer):
        new_status = serializer.validated_data.get("status")
        extra = {}
        if new_status in ("resolved", "dismissed"):
            extra["resolved_by"] = self.request.user
            extra["resolved_at"] = timezone.now()
        serializer.save(**extra)


class ContactMessageView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ContactMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": "Thank you for contacting SKILLBRIDGE! Your message has been received."},
            status=status.HTTP_201_CREATED,
        )


class PublicPlatformStatsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response(
            {
                "total_students": StudentProfile.objects.count(),
                "total_businesses": BusinessProfile.objects.count(),
                "total_jobs": Job.objects.exclude(status="flagged").count(),
                "open_jobs": Job.objects.filter(status="open").count(),
                "completed_jobs": Job.objects.filter(status="completed").count(),
                "total_skills": Skill.objects.filter(is_approved=True).count(),
                "total_categories": SkillCategory.objects.filter(is_active=True).count(),
                "verified_badges": StudentSkill.objects.filter(is_verified=True).count(),
            }
        )


class AdminAnalyticsView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        total_students = User.objects.filter(role="student").count()
        total_businesses = User.objects.filter(role="business").count()
        total_jobs = Job.objects.count()
        open_jobs = Job.objects.filter(status="open").count()
        active_jobs = Job.objects.filter(status__in=["open", "in_progress"]).count()
        completed_jobs = Job.objects.filter(status="completed").count()
        flagged_jobs = Job.objects.filter(status="flagged").count()
        total_applications = Application.objects.count()

        # Applications breakdown
        app_statuses = list(
            Application.objects.values("status").annotate(count=Count("id")).order_by("status")
        )

        # Jobs by category
        category_demand = list(
            SkillCategory.objects.annotate(
                jobs_count=Count("jobs", distinct=True),
                skills_count=Count("skills", distinct=True),
            )
            .values("name", "jobs_count", "skills_count")
            .order_by("-jobs_count")[:10]
        )

        # Top demanded skills
        top_skills = list(
            Skill.objects.annotate(
                demand=Count("job_requirements", distinct=True),
                supply=Count("student_entries", distinct=True),
            )
            .filter(is_approved=True)
            .values("name", "demand", "supply")
            .order_by("-demand", "-supply")[:10]
        )

        # District distribution (Kerala)
        district_jobs = list(
            Job.objects.exclude(district="")
            .values("district")
            .annotate(count=Count("id"))
            .order_by("-count")[:10]
        )

        # Monthly user growth (last 6 months)
        six_months_ago = timezone.now() - timedelta(days=180)
        growth_qs = (
            User.objects.filter(created_at__gte=six_months_ago)
            .annotate(month=TruncMonth("created_at"))
            .values("month", "role")
            .annotate(count=Count("id"))
            .order_by("month")
        )
        monthly_growth = {}
        for row in growth_qs:
            label = row["month"].strftime("%b %Y") if row["month"] else "Unknown"
            monthly_growth.setdefault(label, {"month": label, "students": 0, "businesses": 0})
            if row["role"] == "student":
                monthly_growth[label]["students"] += row["count"]
            elif row["role"] == "business":
                monthly_growth[label]["businesses"] += row["count"]

        return Response(
            {
                "overview": {
                    "total_students": total_students,
                    "total_businesses": total_businesses,
                    "total_users": total_students + total_businesses,
                    "total_jobs": total_jobs,
                    "open_jobs": open_jobs,
                    "active_jobs": active_jobs,
                    "completed_jobs": completed_jobs,
                    "flagged_jobs": flagged_jobs,
                    "total_applications": total_applications,
                    "pending_certificates": Certificate.objects.filter(verification_status="pending").count(),
                    "verified_certificates": Certificate.objects.filter(verification_status="approved").count(),
                    "open_reports": Report.objects.filter(status__in=["open", "reviewing"]).count(),
                    "flagged_reviews": Review.objects.filter(is_flagged=True).count(),
                    "pending_skills": Skill.objects.filter(is_approved=False).count(),
                    "verified_skill_badges": StudentSkill.objects.filter(is_verified=True).count(),
                },
                "application_statuses": app_statuses,
                "category_demand": category_demand,
                "top_skills": top_skills,
                "district_jobs": district_jobs,
                "user_growth": list(monthly_growth.values()),
            }
        )


class AdminUsersView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        role = request.query_params.get("role")
        search = request.query_params.get("search", "").strip()
        qs = User.objects.all().order_by("-created_at")
        if role in ("student", "business", "admin"):
            qs = qs.filter(role=role)
        if search:
            from django.db.models import Q
            qs = qs.filter(Q(full_name__icontains=search) | Q(email__icontains=search))
        return Response(UserSerializer(qs[:200], many=True, context={"request": request}).data)

    def patch(self, request):
        user_id = request.data.get("user_id")
        is_active = request.data.get("is_active")
        user = User.objects.filter(pk=user_id).first()
        if not user:
            return Response({"error": True, "message": "User not found."}, status=404)
        if user.id == request.user.id:
            return Response({"error": True, "message": "You cannot deactivate your own account."}, status=400)
        if is_active is not None:
            user.is_active = bool(is_active)
            user.save(update_fields=["is_active", "updated_at"])
        return Response(UserSerializer(user, context={"request": request}).data)
