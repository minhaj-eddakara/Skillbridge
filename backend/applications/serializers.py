from rest_framework import serializers
from jobs.models import Job
from .models import Application


class ApplicationSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(source="job.title", read_only=True)
    job_status = serializers.CharField(source="job.status", read_only=True)
    job_budget = serializers.DecimalField(source="job.budget", max_digits=12, decimal_places=2, read_only=True)
    job_work_mode = serializers.CharField(source="job.work_mode", read_only=True)
    job_district = serializers.CharField(source="job.district", read_only=True)
    business_name = serializers.CharField(source="job.business.company_name", read_only=True)
    business_user_id = serializers.IntegerField(source="job.business.user_id", read_only=True)
    student_name = serializers.CharField(source="student.user.full_name", read_only=True)
    student_user_id = serializers.IntegerField(source="student.user_id", read_only=True)
    student_headline = serializers.CharField(source="student.headline", read_only=True)
    student_district = serializers.CharField(source="student.district", read_only=True)
    student_verified_skills = serializers.SerializerMethodField()
    has_reviewed = serializers.SerializerMethodField()
    job = serializers.PrimaryKeyRelatedField(queryset=Job.objects.all())

    class Meta:
        model = Application
        fields = [
            "id",
            "job",
            "job_title",
            "job_status",
            "job_budget",
            "job_work_mode",
            "job_district",
            "business_name",
            "business_user_id",
            "student",
            "student_name",
            "student_user_id",
            "student_headline",
            "student_district",
            "student_verified_skills",
            "cover_letter",
            "proposed_budget",
            "estimated_days",
            "status",
            "match_score",
            "business_notes",
            "has_reviewed",
            "completed_at",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "student", "match_score", "completed_at", "created_at", "updated_at"]

    def get_student_verified_skills(self, obj):
        return obj.student.student_skills.filter(is_verified=True).count()

    def get_has_reviewed(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return obj.job.reviews.filter(reviewer=request.user).exists()
        return False
