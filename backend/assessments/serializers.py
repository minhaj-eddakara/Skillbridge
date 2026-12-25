from rest_framework import serializers
from .models import Assessment, AssessmentQuestion, AssessmentResult


class AssessmentQuestionPublicSerializer(serializers.ModelSerializer):
    """Does NOT expose correct_option_index to students taking the test."""

    class Meta:
        model = AssessmentQuestion
        fields = ["id", "question_text", "options", "points", "order"]


class AssessmentSerializer(serializers.ModelSerializer):
    skill_name = serializers.CharField(source="skill.name", read_only=True)
    category_name = serializers.CharField(source="skill.category.name", read_only=True)
    questions_count = serializers.SerializerMethodField()
    user_best_score = serializers.SerializerMethodField()
    user_passed = serializers.SerializerMethodField()

    class Meta:
        model = Assessment
        fields = [
            "id",
            "skill",
            "skill_name",
            "category_name",
            "title",
            "description",
            "pass_percentage",
            "duration_minutes",
            "difficulty",
            "is_active",
            "questions_count",
            "user_best_score",
            "user_passed",
            "created_at",
        ]

    def get_questions_count(self, obj):
        return obj.questions.count()

    def _user_results(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated and request.user.role == "student":
            if hasattr(request.user, "student_profile"):
                return obj.results.filter(student=request.user.student_profile)
        return None

    def get_user_best_score(self, obj):
        res = self._user_results(obj)
        if not res or not res.exists():
            return None
        return float(max(r.percentage for r in res))

    def get_user_passed(self, obj):
        res = self._user_results(obj)
        return bool(res and res.filter(passed=True).exists())


class AssessmentDetailSerializer(AssessmentSerializer):
    questions = AssessmentQuestionPublicSerializer(many=True, read_only=True)

    class Meta(AssessmentSerializer.Meta):
        fields = AssessmentSerializer.Meta.fields + ["questions"]


class AssessmentResultSerializer(serializers.ModelSerializer):
    assessment_title = serializers.CharField(source="assessment.title", read_only=True)
    skill_name = serializers.CharField(source="assessment.skill.name", read_only=True)
    student_name = serializers.CharField(source="student.user.full_name", read_only=True)

    class Meta:
        model = AssessmentResult
        fields = [
            "id",
            "assessment",
            "assessment_title",
            "skill_name",
            "student",
            "student_name",
            "score",
            "total_points",
            "percentage",
            "passed",
            "answers",
            "taken_at",
        ]
