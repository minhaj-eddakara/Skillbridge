from django.db.models import Q
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminRole, IsStudent
from applications.models import Application
from notifications.models import Notification
from notifications.utils import notify_user
from portfolios.models import Portfolio
from portfolios.serializers import PortfolioSerializer
from .models import Certificate, StudentProfile, StudentSkill
from .serializers import (
    CertificateSerializer,
    StudentProfileSerializer,
    StudentPublicProfileSerializer,
    StudentSkillSerializer,
)


def _get_or_create_student_profile(user):
    profile, _ = StudentProfile.objects.get_or_create(user=user)
    return profile


class StudentListView(generics.ListAPIView):
    serializer_class = StudentPublicProfileSerializer
    permission_classes = [permissions.AllowAny]
    search_fields = ["user__full_name", "headline", "district", "location", "student_skills__skill__name"]
    filterset_fields = ["district", "availability", "work_preference"]

    def get_queryset(self):
        qs = StudentProfile.objects.select_related("user").prefetch_related(
            "student_skills__skill__category", "portfolios__skills"
        ).filter(user__is_active=True)
        skill_id = self.request.query_params.get("skill")
        if skill_id:
            qs = qs.filter(student_skills__skill_id=skill_id)
        verified_only = self.request.query_params.get("verified_only")
        if verified_only in ("true", "1"):
            qs = qs.filter(student_skills__is_verified=True)
        return qs.distinct()


class StudentDetailPublicView(generics.RetrieveAPIView):
    queryset = StudentProfile.objects.select_related("user").prefetch_related(
        "student_skills__skill__category", "portfolios__skills"
    ).filter(user__is_active=True)
    serializer_class = StudentPublicProfileSerializer
    permission_classes = [permissions.AllowAny]


class StudentMyProfileView(APIView):
    permission_classes = [IsStudent]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get(self, request):
        profile = _get_or_create_student_profile(request.user)
        return Response(StudentProfileSerializer(profile, context={"request": request}).data)

    def put(self, request):
        profile = _get_or_create_student_profile(request.user)
        serializer = StudentProfileSerializer(
            profile, data=request.data, partial=True, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def patch(self, request):
        return self.put(request)


class StudentDashboardStatsView(APIView):
    permission_classes = [IsStudent]

    def get(self, request):
        profile = _get_or_create_student_profile(request.user)
        apps = Application.objects.filter(student=profile)
        return Response(
            {
                "profile_completion": profile.calculate_profile_completion(),
                "total_applications": apps.count(),
                "pending_applications": apps.filter(status__in=["pending", "under_review"]).count(),
                "shortlisted_applications": apps.filter(status="shortlisted").count(),
                "accepted_applications": apps.filter(status="accepted").count(),
                "completed_jobs": apps.filter(status="completed").count(),
                "total_skills": profile.student_skills.count(),
                "verified_skills": profile.student_skills.filter(is_verified=True).count(),
                "certificates_verified": profile.certificates.filter(verification_status="approved").count(),
                "certificates_pending": profile.certificates.filter(verification_status="pending").count(),
                "portfolio_count": profile.portfolios.count(),
                "unread_notifications": Notification.objects.filter(user=request.user, is_read=False).count(),
                "average_rating": (
                    round(
                        sum(r.rating for r in request.user.reviews_received.filter(is_hidden=False))
                        / request.user.reviews_received.filter(is_hidden=False).count(),
                        1,
                    )
                    if request.user.reviews_received.filter(is_hidden=False).exists()
                    else 0.0
                ),
            }
        )


class StudentSkillViewSet(viewsets.ModelViewSet):
    serializer_class = StudentSkillSerializer
    permission_classes = [IsStudent]
    pagination_class = None

    def get_queryset(self):
        profile = _get_or_create_student_profile(self.request.user)
        return StudentSkill.objects.filter(student=profile).select_related(
            "skill", "skill__category"
        )

    def create(self, request, *args, **kwargs):
        profile = _get_or_create_student_profile(request.user)
        skill_id = request.data.get("skill")
        existing = StudentSkill.objects.filter(student=profile, skill_id=skill_id).first()
        if existing:
            serializer = self.get_serializer(existing, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(student=profile)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class StudentPortfolioQuickView(generics.ListCreateAPIView):
    """Handles /api/students/portfolio/ as specified in the API contract."""
    serializer_class = PortfolioSerializer
    permission_classes = [IsStudent]
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    pagination_class = None

    def get_queryset(self):
        profile = _get_or_create_student_profile(self.request.user)
        return Portfolio.objects.filter(student=profile).prefetch_related("skills")

    def perform_create(self, serializer):
        profile = _get_or_create_student_profile(self.request.user)
        serializer.save(student=profile)


class CertificateViewSet(viewsets.ModelViewSet):
    serializer_class = CertificateSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    filterset_fields = ["verification_status", "skill"]
    pagination_class = None

    def get_queryset(self):
        user = self.request.user
        qs = Certificate.objects.select_related("student__user", "skill")
        if user.role == "admin" or user.is_staff:
            return qs
        if user.role == "student":
            return qs.filter(student=_get_or_create_student_profile(user))
        return qs.filter(verification_status="approved")

    def get_permissions(self):
        if self.action in ["verify", "reject_cert"]:
            return [IsAdminRole()]
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsStudent()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        profile = _get_or_create_student_profile(self.request.user)
        serializer.save(student=profile, verification_status="pending")

    @action(detail=True, methods=["post"], permission_classes=[IsAdminRole])
    def verify(self, request, pk=None):
        cert = self.get_object()
        cert.verification_status = "approved"
        cert.verified_by = request.user
        cert.verified_at = timezone.now()
        cert.rejection_reason = ""
        cert.save()

        # Automatically verify linked student skill if present
        if cert.skill_id:
            ss, _ = StudentSkill.objects.get_or_create(
                student=cert.student,
                skill=cert.skill,
                defaults={"proficiency": 2},
            )
            ss.is_verified = True
            ss.verified_source = "certificate"
            ss.verified_at = timezone.now()
            ss.save()

        notify_user(
            cert.student.user,
            title="Certificate Verified",
            message=f"Your certificate '{cert.title}' has been verified by an administrator.",
            notification_type="verification",
            link="/student/certificates",
        )
        return Response(self.get_serializer(cert).data)

    @action(detail=True, methods=["post"], url_path="reject", permission_classes=[IsAdminRole])
    def reject_cert(self, request, pk=None):
        cert = self.get_object()
        cert.verification_status = "rejected"
        cert.rejection_reason = str(request.data.get("reason", "Could not verify authenticity."))
        cert.verified_by = request.user
        cert.verified_at = timezone.now()
        cert.save()
        notify_user(
            cert.student.user,
            title="Certificate Verification Update",
            message=f"Your certificate '{cert.title}' was rejected: {cert.rejection_reason}",
            notification_type="verification",
            link="/student/certificates",
        )
        return Response(self.get_serializer(cert).data)
