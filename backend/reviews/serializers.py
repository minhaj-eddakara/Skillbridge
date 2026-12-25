from rest_framework import serializers
from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(source="job.title", read_only=True)
    reviewer_name = serializers.CharField(source="reviewer.full_name", read_only=True)
    reviewer_role = serializers.CharField(source="reviewer.role", read_only=True)
    reviewee_name = serializers.CharField(source="reviewee.full_name", read_only=True)
    reviewee_role = serializers.CharField(source="reviewee.role", read_only=True)

    class Meta:
        model = Review
        fields = [
            "id",
            "job",
            "job_title",
            "application",
            "reviewer",
            "reviewer_name",
            "reviewer_role",
            "reviewee",
            "reviewee_name",
            "reviewee_role",
            "rating",
            "comment",
            "is_flagged",
            "is_hidden",
            "created_at",
        ]
        read_only_fields = ["id", "reviewer", "is_flagged", "is_hidden", "created_at"]
