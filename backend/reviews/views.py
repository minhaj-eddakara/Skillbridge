from django.db.models import Q
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from accounts.permissions import IsAdminRole
from applications.models import Application
from notifications.utils import notify_user
from reports.models import Report
from .models import Review
from .serializers import ReviewSerializer


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    filterset_fields = ["job", "reviewee", "reviewer", "is_flagged", "is_hidden"]
    ordering = ["-created_at"]

    def get_queryset(self):
        qs = Review.objects.select_related("job", "reviewer", "reviewee")
        user = self.request.user
        if user.is_authenticated and (user.role == "admin" or user.is_staff):
            return qs
        if self.request.query_params.get("mine") in ("1", "true") and user.is_authenticated:
            return qs.filter(Q(reviewer=user) | Q(reviewee=user))
        return qs.filter(is_hidden=False)

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        if self.action in ["moderate"]:
            return [IsAdminRole()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        job = serializer.validated_data["job"]
        reviewee = serializer.validated_data["reviewee"]
        reviewer = self.request.user

        # Only allow reviews for completed jobs/applications
        completed_app = Application.objects.filter(
            job=job, status="completed"
        ).select_related("student__user", "job__business__user").first()
        if not completed_app and job.status != "completed":
            raise ValidationError("Reviews can only be submitted for completed jobs.")

        if reviewer.id == reviewee.id:
            raise ValidationError("You cannot review yourself.")

        # Validate reviewer/reviewee are actual participants in the completed job
        if completed_app:
            participants = {completed_app.student.user_id, completed_app.job.business.user_id}
            if reviewer.id not in participants or reviewee.id not in participants:
                raise ValidationError("Only participants of the completed job can leave reviews.")

        if Review.objects.filter(job=job, reviewer=reviewer, reviewee=reviewee).exists():
            raise ValidationError("You have already reviewed this user for this job.")

        review = serializer.save(reviewer=reviewer, application=completed_app)
        notify_user(
            reviewee,
            title=f"New {review.rating}-Star Review",
            message=f"{reviewer.full_name} left a review for '{job.title}': \"{review.comment[:80]}\"",
            notification_type="new_review",
            link="/student/dashboard" if reviewee.role == "student" else "/business/reviews",
        )

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def report(self, request, pk=None):
        review = self.get_object()
        review.is_flagged = True
        review.save(update_fields=["is_flagged", "updated_at"])
        Report.objects.create(
            reporter=request.user,
            target_type="review",
            target_id=review.id,
            reason=str(request.data.get("reason", "Inappropriate review"))[:150],
            details=str(request.data.get("details", "")),
        )
        return Response({"message": "Review has been reported for administrator moderation."})

    @action(detail=True, methods=["post"], permission_classes=[IsAdminRole])
    def moderate(self, request, pk=None):
        review = self.get_object()
        action_type = request.data.get("action")
        if action_type == "hide":
            review.is_hidden = True
        elif action_type == "restore":
            review.is_hidden = False
            review.is_flagged = False
        elif action_type == "dismiss":
            review.is_flagged = False
        review.save(update_fields=["is_hidden", "is_flagged", "updated_at"])
        return Response(self.get_serializer(review).data)
