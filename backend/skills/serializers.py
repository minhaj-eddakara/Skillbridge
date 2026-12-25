from rest_framework import serializers
from .models import Skill, SkillCategory


class SkillCategorySerializer(serializers.ModelSerializer):
    skills_count = serializers.IntegerField(read_only=True, default=0)
    jobs_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = SkillCategory
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "icon",
            "is_active",
            "skills_count",
            "jobs_count",
            "created_at",
        ]
        read_only_fields = ["id", "slug", "created_at"]


class SkillSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    created_by_name = serializers.CharField(source="created_by.full_name", read_only=True, default="")

    class Meta:
        model = Skill
        fields = [
            "id",
            "name",
            "slug",
            "category",
            "category_name",
            "description",
            "is_approved",
            "is_custom",
            "created_by",
            "created_by_name",
            "created_at",
        ]
        read_only_fields = ["id", "slug", "is_custom", "created_by", "created_at"]
