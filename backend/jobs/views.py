import django_filters
from django.db.models import F
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from accounts.permissions import IsAdminRole, IsBusinessOrAdmin
from businesses.models import BusinessProfile
from notifications.utils import notify_user
from .models import Job
from .serializers import JobSerializer


class JobFilter(django_filters.FilterSet):
    min_budget = django_filters.NumberFilter(field_name="budget", lookup_expr="gte")
    max_budget = django_filters.NumberFilter(field_name="budget", lookup_expr="lte")
    skill = django_filters.NumberFilter(field_name="requirements__skill_id")

    class Meta:
        model = Job
        fields = ["category", "work_mode", "district", "status", "is_featured", "business"]


class JobViewSet(viewsets.ModelViewSet):
    serializer_class = JobSerializer
    filterset_class = JobFilter
    search_fields = ["title", "description", "business__company_name", "district", "location", "requirements__skill__name"]
    ordering_fields = ["created_at", "budget", "deadline", "views_count"]
    ordering = ["-created_at"]

    def get_queryset(self):
        qs = (
            Job.objects.select_related("business__user", "category")
            .prefetch_related("requirements__skill__category", "applications")
            .distinct()
        )
        user = self.request.user
        mine = self.request.query_params.get("mine")
        if mine in ("1", "true") and user.is_authenticated and user.role == "business":
            bp, _ = BusinessProfile.objects.get_or_create(
                user=user, defaults={"company_name": user.full_name}
            )
            return qs.filter(business=bp)
        if user.is_authenticated and (user.role == "admin" or user.is_staff):
            return qs
        if self.action == "list":
            if self.request.query_params.get("status"):
                return qs.exclude(status="flagged") if not (user.is_authenticated and user.role == "business") else qs
            return qs.filter(status__in=["open", "in_progress"])
        return qs

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        if self.action in ["create", "update", "partial_update", "destroy", "complete"]:
            return [IsBusinessOrAdmin()]
        if self.action in ["moderate"]:
            return [IsAdminRole()]
        return [permissions.IsAuthenticated()]

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        Job.objects.filter(pk=instance.pk).update(views_count=F("views_count") + 1)
        instance.refresh_from_db(fields=["views_count"])
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    def perform_create(self, serializer):
        if self.request.user.role == "admin":
            business = BusinessProfile.objects.first()
            if not business:
                raise PermissionDenied("No business profile available.")
        else:
            business, _ = BusinessProfile.objects.get_or_create(
                user=self.request.user,
                defaults={"company_name": self.request.user.full_name},
            )
        serializer.save(business=business)

    def perform_update(self, serializer):
        user = self.request.user
        if user.role != "admin" and serializer.instance.business.user_id != user.id:
            raise PermissionDenied("You can only modify your own job listings.")
        serializer.save()

    def perform_destroy(self, instance):
        user = self.request.user
        if user.role != "admin" and instance.business.user_id != user.id:
            raise PermissionDenied("You can only delete your own job listings.")
        instance.delete()

    @action(detail=True, methods=["post"])
    def complete(self, request, pk=None):
        job = self.get_object()
        if request.user.role != "admin" and job.business.user_id != request.user.id:
            raise PermissionDenied("Only the job owner can mark a job as completed.")
        job.status = "completed"
        job.save(update_fields=["status", "updated_at"])
        # Mark accepted applications as completed and notify students
        from django.utils import timezone
        accepted = job.applications.filter(status="accepted").select_related("student__user")
        for app in accepted:
            app.status = "completed"
            app.completed_at = timezone.now()
            app.save(update_fields=["status", "completed_at", "updated_at"])
            notify_user(
                app.student.user,
                title="Job Marked as Completed",
                message=f"'{job.title}' by {job.business.company_name} has been completed. You can now leave a review!",
                notification_type="job_completed",
                link="/student/applications",
            )
        return Response(self.get_serializer(job).data)

    @action(detail=True, methods=["post"], permission_classes=[IsAdminRole])
    def moderate(self, request, pk=None):
        job = self.get_object()
        new_status = request.data.get("status")
        if new_status not in ("open", "closed", "flagged", "completed"):
            return Response(
                {"error": True, "message": "Invalid status."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        job.status = new_status
        job.save(update_fields=["status", "updated_at"])
        return Response(self.get_serializer(job).data)
