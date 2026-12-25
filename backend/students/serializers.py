from rest_framework import serializers
from skills.models import Skill
from portfolios.serializers import PortfolioSerializer
from .models import Certificate, StudentProfile, StudentSkill


class StudentSkillSerializer(serializers.ModelSerializer):
    skill_name = serializers.CharField(source="skill.name", read_only=True)
    category_id = serializers.IntegerField(source="skill.category_id", read_only=True)
    category_name = serializers.CharField(source="skill.category.name", read_only=True)
    proficiency_label = serializers.CharField(source="get_proficiency_display", read_only=True)
    skill = serializers.PrimaryKeyRelatedField(queryset=Skill.objects.all())

    class Meta:
        model = StudentSkill
        fields = [
            "id",
            "skill",
            "skill_name",
            "category_id",
            "category_name",
            "proficiency",
            "proficiency_label",
            "years_experience",
            "is_verified",
            "verified_source",
            "verified_score",
            "verified_at",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "is_verified",
            "verified_source",
            "verified_score",
            "verified_at",
            "created_at",
        ]


class CertificateSerializer(serializers.ModelSerializer):
    skill_name = serializers.CharField(source="skill.name", read_only=True, default="")
    student_name = serializers.CharField(source="student.user.full_name", read_only=True)
    student_email = serializers.CharField(source="student.user.email", read_only=True)
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = Certificate
        fields = [
            "id",
            "student",
            "student_name",
            "student_email",
            "skill",
            "skill_name",
            "title",
            "issuer",
            "issue_date",
            "credential_url",
            "file",
            "file_url",
            "verification_status",
            "rejection_reason",
            "verified_at",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "student",
            "verification_status",
            "rejection_reason",
            "verified_at",
            "created_at",
        ]

    def get_file_url(self, obj):
        if obj.file:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.file.url) if request else obj.file.url
        return None


class StudentProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source="user.full_name", required=False)
    email = serializers.EmailField(source="user.email", read_only=True)
    phone = serializers.CharField(source="user.phone", required=False, allow_blank=True)
    is_demo = serializers.BooleanField(source="user.is_demo", read_only=True)
    is_active = serializers.BooleanField(source="user.is_active", read_only=True)
    user_id = serializers.IntegerField(source="user.id", read_only=True)
    avatar_url = serializers.SerializerMethodField()
    skills = StudentSkillSerializer(source="student_skills", many=True, read_only=True)
    certificates = CertificateSerializer(many=True, read_only=True)
    profile_completion = serializers.SerializerMethodField()
    verified_skills_count = serializers.SerializerMethodField()
    completed_jobs_count = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()
    reviews_count = serializers.SerializerMethodField()

    class Meta:
        model = StudentProfile
        fields = [
            "id",
            "user_id",
            "full_name",
            "email",
            "phone",
            "is_demo",
            "is_active",
            "avatar",
            "avatar_url",
            "headline",
            "bio",
            "education",
            "institution",
            "graduation_year",
            "experience_summary",
            "location",
            "district",
            "state",
            "availability",
            "work_preference",
            "expected_hourly_rate",
            "github_url",
            "linkedin_url",
            "website_url",
            "is_portfolio_public",
            "skills",
            "certificates",
            "profile_completion",
            "verified_skills_count",
            "completed_jobs_count",
            "average_rating",
            "reviews_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "user_id", "email", "is_demo", "is_active", "created_at", "updated_at"]

    def get_avatar_url(self, obj):
        if obj.avatar:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.avatar.url) if request else obj.avatar.url
        return None

    def get_profile_completion(self, obj):
        return obj.calculate_profile_completion()

    def get_verified_skills_count(self, obj):
        return obj.student_skills.filter(is_verified=True).count()

    def get_completed_jobs_count(self, obj):
        return obj.applications.filter(status="completed").count()

    def get_average_rating(self, obj):
        reviews = obj.user.reviews_received.filter(is_hidden=False)
        if not reviews.exists():
            return 0.0
        return round(sum(r.rating for r in reviews) / reviews.count(), 1)

    def get_reviews_count(self, obj):
        return obj.user.reviews_received.filter(is_hidden=False).count()

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        if user_data:
            user = instance.user
            if "full_name" in user_data:
                user.full_name = user_data["full_name"]
            if "phone" in user_data:
                user.phone = user_data["phone"]
            user.save()
        return super().update(instance, validated_data)


class StudentPublicProfileSerializer(StudentProfileSerializer):
    portfolios = serializers.SerializerMethodField()

    class Meta(StudentProfileSerializer.Meta):
        fields = [
            f
            for f in StudentProfileSerializer.Meta.fields
            if f not in ("email", "phone", "certificates")
        ] + ["portfolios"]

    def get_portfolios(self, obj):
        if not obj.is_portfolio_public:
            return []
        qs = obj.portfolios.filter(is_public=True)
        return PortfolioSerializer(qs, many=True, context=self.context).data
