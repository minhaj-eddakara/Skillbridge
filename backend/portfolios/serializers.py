import json
from rest_framework import serializers
from skills.models import Skill
from .models import Portfolio


class PortfolioSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.user.full_name", read_only=True)
    image_url = serializers.SerializerMethodField()
    skill_names = serializers.SerializerMethodField()
    skills = serializers.PrimaryKeyRelatedField(
        queryset=Skill.objects.all(), many=True, required=False
    )

    class Meta:
        model = Portfolio
        fields = [
            "id",
            "student",
            "student_name",
            "title",
            "description",
            "image",
            "image_url",
            "project_url",
            "github_url",
            "technologies",
            "skills",
            "skill_names",
            "completed_job",
            "is_public",
            "is_featured",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "student", "created_at", "updated_at"]

    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return None

    def get_skill_names(self, obj):
        return [{"id": s.id, "name": s.name} for s in obj.skills.all()]

    def to_internal_value(self, data):
        mutable = data.copy() if hasattr(data, "copy") else dict(data)
        tech = mutable.get("technologies")
        if isinstance(tech, str):
            try:
                parsed = json.loads(tech)
                mutable["technologies"] = parsed if isinstance(parsed, list) else [str(parsed)]
            except ValueError:
                mutable["technologies"] = [t.strip() for t in tech.split(",") if t.strip()]
        return super().to_internal_value(mutable)
