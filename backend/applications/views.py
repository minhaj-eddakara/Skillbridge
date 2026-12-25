from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from businesses.models import BusinessProfile
from matching.engine import compute_match
from notifications.utils import notify_user
from students.models import StudentProfile
from .models import Application
from .serializers import ApplicationSerializer


STATUS_NOTIFICATIONS = {
    "under_review": ("Application Under Review", "application_review"),
    "shortlisted": ("You've Been Shortlisted!", "application_shortlisted"),
    "accepted": ("Application Accepted!", "application_accepted"),
    "rejected": ("Application Update", "application_rejected"),
    "completed": ("Project Completed", "job_completed"),
}


class ApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["job", "status", "student"]
    ordering_fields = ["created_at", "match_score", "status"]
    ordering = ["-created_at"]

    def get_queryset(self):
        user = self.request.user
        qs = Application.objects.select_related(
            "job__business__user",
            "student__user",
        ).prefetch_related("student__student_skills", "job__reviews")

        if user.role == "admin" or user.is_staff:
            return qs
        if user.role == "student":
            profile, _ = StudentProfile.objects.get_or_create(user=user)
            return qs.filter(student=profile)
        if user.role == "business":
            bp, _ = BusinessProfile.objects.get_or_create(
                user=user, defaults={"company_name": user.full_name}
            )
            return qs.filter(job__business=bp)
        return qs.none()

    def create(self, request, *args, **kwargs):
        if request.user.role != "student":
            raise PermissionDenied("Only students can apply for micro-jobs.")
        profile, _ = StudentProfile.objects.get_or_create(user=request.user)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        job = serializer.validated_data["job"]

        if job.status not in ("open", "in_progress"):
            raise ValidationError("This job is no longer accepting applications.")

        existing = Application.objects.filter(job=job, student=profile).first()
        if existing:
            if existing.status == "withdrawn":
                existing.status = "pending"
                existing.cover_letter = serializer.validated_data.get("cover_letter", existing.cover_letter)
                existing.proposed_budget = serializer.validated_data.get("proposed_budget", existing.proposed_budget)
                existing.estimated_days = serializer.validated_data.get("estimated_days", existing.estimated_days)
                existing.save()
                return Response(self.get_serializer(existing).data, status=status.HTTP_200_OK)
            raise ValidationError("You have already applied to this job.")

        match = compute_match(profile, job)
        app = serializer.save(
            student=profile,
            status="pending",
            match_score=match["match_score"],
        )

        notify_user(
            request.user,
            title="Application Submitted",
            message=f"Your application for '{job.title}' ({match['match_score']}% AI match) was submitted.",
            notification_type="application_submitted",
            link="/student/applications",
        )
        notify_user(
            job.business.user,
            title="New Job Applicant",
            message=f"{request.user.full_name} applied to '{job.title}' ({match['match_score']}% AI match).",
            notification_type="application_submitted",
            link=f"/business/applicants?job={job.id}",
        )
        return Response(self.get_serializer(app).data, status=status.HTTP_201_CREATED)

    def perform_update(self, serializer):
        app = serializer.instance
        user = self.request.user
        old_status = app.status
        new_status = serializer.validated_data.get("status", old_status)

        if user.role == "student":
            if app.student.user_id != user.id:
                raise PermissionDenied("Not your application.")
            if new_status != old_status and new_status != "withdrawn":
                raise PermissionDenied("Students can only withdraw their applications.")
            serializer.save()
            return

        if user.role == "business":
            if app.job.business.user_id != user.id:
                raise PermissionDenied("Not your job listing.")
            allowed = {"pending", "under_review", "shortlisted", "accepted", "rejected", "completed"}
            if new_status not in allowed:
                raise ValidationError(f"Invalid status transition to '{new_status}'.")
            extra = {}
            if new_status == "completed" and old_status != "completed":
                extra["completed_at"] = timezone.now()
            updated = serializer.save(**extra)
            if new_status == "accepted" and updated.job.status == "open":
                updated.job.status = "in_progress"
                updated.job.save(update_fields=["status", "updated_at"])
            if new_status == "completed" and updated.job.status != "completed":
                updated.job.status = "completed"
                updated.job.save(update_fields=["status", "updated_at"])
            if new_status != old_status and new_status in STATUS_NOTIFICATIONS:
                title, ntype = STATUS_NOTIFICATIONS[new_status]
                notify_user(
                    updated.student.user,
                    title=title,
                    message=f"Your application for '{updated.job.title}' is now marked as {updated.get_status_display()}.",
                    notification_type=ntype,
                    link="/student/applications",
                )
            return

        if user.role == "admin" or user.is_staff:
            serializer.save()
            return

        raise PermissionDenied("Permission denied.")
