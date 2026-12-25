from rest_framework import serializers
from .models import BusinessProfile


class BusinessProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source="user.full_name", required=False)
    email = serializers.EmailField(source="user.email", read_only=True)
    is_demo = serializers.BooleanField(source="user.is_demo", read_only=True)
    is_active = serializers.BooleanField(source="user.is_active", read_only=True)
    user_id = serializers.IntegerField(source="user.id", read_only=True)
    logo_url = serializers.SerializerMethodField()
    jobs_count = serializers.SerializerMethodField()
    open_jobs_count = serializers.SerializerMethodField()

    class Meta:
        model = BusinessProfile
        fields = [
            "id",
            "user_id",
            "full_name",
            "email",
            "is_demo",
            "is_active",
            "company_name",
            "logo",
            "logo_url",
            "industry",
            "description",
            "location",
            "district",
            "state",
            "contact_email",
            "contact_phone",
            "website_url",
            "team_size",
            "is_verified",
            "jobs_count",
            "open_jobs_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "user_id", "email", "is_demo", "is_active", "is_verified", "created_at", "updated_at"]

    def get_logo_url(self, obj):
        if obj.logo:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.logo.url) if request else obj.logo.url
        return None

    def get_jobs_count(self, obj):
        return obj.jobs.count()

    def get_open_jobs_count(self, obj):
        return obj.jobs.filter(status="open").count()

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        if user_data and "full_name" in user_data:
            instance.user.full_name = user_data["full_name"]
            instance.user.save(update_fields=["full_name", "updated_at"])
        return super().update(instance, validated_data)
