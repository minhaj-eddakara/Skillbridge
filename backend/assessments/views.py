from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from accounts.permissions import IsAdminRole, IsStudent
from notifications.utils import notify_user
from students.models import StudentProfile, StudentSkill
from .models import Assessment, AssessmentResult
from .serializers import (
    AssessmentDetailSerializer,
    AssessmentResultSerializer,
    AssessmentSerializer,
)


class AssessmentViewSet(viewsets.ModelViewSet):
    filterset_fields = ["skill", "difficulty", "is_active"]
    search_fields = ["title", "skill__name", "description"]
    pagination_class = None

    def get_queryset(self):
        qs = Assessment.objects.select_related("skill__category").prefetch_related("questions", "results")
        if self.request.user.is_authenticated and self.request.user.role == "admin":
            return qs
        return qs.filter(is_active=True)

    def get_serializer_class(self):
        if self.action == "retrieve":
            return AssessmentDetailSerializer
        return AssessmentSerializer

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        if self.action == "submit":
            return [IsStudent()]
        if self.action == "my_results":
            return [IsStudent()]
        return [IsAdminRole()]

    @action(detail=True, methods=["post"], permission_classes=[IsStudent])
    def submit(self, request, pk=None):
        assessment = self.get_object()
        student, _ = StudentProfile.objects.get_or_create(user=request.user)
        answers = request.data.get("answers", {})
        if not isinstance(answers, dict):
            return Response(
                {"error": True, "message": "answers must be a mapping of question_id to option index."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        questions = list(assessment.questions.all())
        if not questions:
            return Response(
                {"error": True, "message": "This assessment has no questions configured."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        score = 0
        total_points = 0
        breakdown = []
        for q in questions:
            total_points += q.points
            selected = answers.get(str(q.id), answers.get(q.id))
            try:
                selected_idx = int(selected) if selected is not None else -1
            except (ValueError, TypeError):
                selected_idx = -1
            is_correct = selected_idx == q.correct_option_index
            if is_correct:
                score += q.points
            breakdown.append(
                {
                    "question_id": q.id,
                    "selected_index": selected_idx,
                    "correct_index": q.correct_option_index,
                    "is_correct": is_correct,
                    "explanation": q.explanation,
                }
            )

        percentage = round((score / total_points) * 100.0, 2) if total_points else 0.0
        passed = percentage >= assessment.pass_percentage

        result = AssessmentResult.objects.create(
            student=student,
            assessment=assessment,
            score=score,
            total_points=total_points,
            percentage=percentage,
            passed=passed,
            answers=answers,
        )

        # Grant Verified Skill Badge automatically on pass!
        badge_awarded = False
        if passed:
            prof = 4 if percentage >= 90 else (3 if percentage >= 80 else 2)
            ss, _ = StudentSkill.objects.get_or_create(
                student=student,
                skill=assessment.skill,
                defaults={"proficiency": prof},
            )
            ss.is_verified = True
            ss.verified_source = "assessment"
            ss.verified_score = percentage
            ss.verified_at = timezone.now()
            if ss.proficiency < prof:
                ss.proficiency = prof
            ss.save()
            badge_awarded = True

            notify_user(
                request.user,
                title=f"Verified Skill Badge Earned: {assessment.skill.name}",
                message=f"Congratulations! You scored {percentage}% on '{assessment.title}' and earned a verified badge.",
                notification_type="verification",
                link="/student/skills",
            )

        return Response(
            {
                "result": AssessmentResultSerializer(result).data,
                "badge_awarded": badge_awarded,
                "pass_percentage": assessment.pass_percentage,
                "breakdown": breakdown,
            },
            status=status.HTTP_201_CREATED,
        )

    @action(detail=False, methods=["get"], url_path="my-results", permission_classes=[IsStudent])
    def my_results(self, request):
        student, _ = StudentProfile.objects.get_or_create(user=request.user)
        qs = AssessmentResult.objects.filter(student=student).select_related("assessment__skill", "student__user")
        return Response(AssessmentResultSerializer(qs, many=True).data)
