from rest_framework import serializers
from skills.models import Skill
from .models import Job, JobRequirement


class JobRequirementSerializer(serializers.ModelSerializer):
    skill_name = serializers.CharField(source="skill.name", read_only=True)
    category_name = serializers.CharField(source="skill.category.name", read_only=True)
    proficiency_label = serializers.CharField(source="get_required_proficiency_display", read_only=True)

    class Meta:
        model = JobRequirement
        fields = [
            "id",
            "skill",
            "skill_name",
            "category_name",
            "required_proficiency",
            "proficiency_label",
            "is_mandatory",
        ]


class JobRequirementInputSerializer(serializers.Serializer):
    skill = serializers.PrimaryKeyRelatedField(queryset=Skill.objects.all())
    required_proficiency = serializers.IntegerField(min_value=1, max_value=4, default=2)
    is_mandatory = serializers.BooleanField(default=True)


class JobSerializer(serializers.ModelSerializer):
    business_name = serializers.CharField(source="business.company_name", read_only=True)
    business_district = serializers.CharField(source="business.district", read_only=True)
    business_verified = serializers.BooleanField(source="business.is_verified", read_only=True)
    business_user_id = serializers.IntegerField(source="business.user_id", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True, default="")
    requirements = JobRequirementSerializer(many=True, read_only=True)
    requirement_inputs = JobRequirementInputSerializer(many=True, write_only=True, required=False)
    applications_count = serializers.SerializerMethodField()
    has_applied = serializers.SerializerMethodField()
    user_application_status = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            "id",
            "business",
            "business_name",
            "business_district",
            "business_verified",
            "business_user_id",
            "category",
            "category_name",
            "title",
            "description",
            "deliverables",
            "budget",
            "budget_type",
            "currency",
            "location",
            "district",
            "state",
            "work_mode",
            "duration_estimate",
            "deadline",
            "status",
            "is_featured",
            "is_demo",
            "views_count",
            "requirements",
            "requirement_inputs",
            "applications_count",
            "has_applied",
            "user_application_status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "business",
            "is_featured",
            "is_demo",
            "views_count",
            "created_at",
            "updated_at",
        ]

    def get_applications_count(self, obj):
        return obj.applications.exclude(status="withdrawn").count()

    def _get_student_app(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated and request.user.role == "student":
            if hasattr(request.user, "student_profile"):
                return obj.applications.filter(student=request.user.student_profile).first()
        return None

    def get_has_applied(self, obj):
        app = self._get_student_app(obj)
        return bool(app and app.status != "withdrawn")

    def get_user_application_status(self, obj):
        app = self._get_student_app(obj)
        return app.status if app else None

    def create(self, validated_data):
        req_inputs = validated_data.pop("requirement_inputs", [])
        job = super().create(validated_data)
        self._save_requirements(job, req_inputs)
        return job

    def update(self, instance, validated_data):
        req_inputs = validated_data.pop("requirement_inputs", None)
        job = super().update(instance, validated_data)
        if req_inputs is not None:
            job.requirements.all().delete()
            self._save_requirements(job, req_inputs)
        return job

    def _save_requirements(self, job, req_inputs):
        seen = set()
        for item in req_inputs:
            skill = item["skill"]
            if skill.id in seen:
                continue
            seen.add(skill.id)
            JobRequirement.objects.create(
                job=job,
                skill=skill,
                required_proficiency=item.get("required_proficiency", 2),
                is_mandatory=item.get("is_mandatory", True),
            )
