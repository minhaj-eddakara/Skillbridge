from rest_framework import serializers
from .models import ContactMessage, Report


class ReportSerializer(serializers.ModelSerializer):
    reporter_name = serializers.CharField(source="reporter.full_name", read_only=True)
    reporter_email = serializers.CharField(source="reporter.email", read_only=True)
    resolved_by_name = serializers.CharField(source="resolved_by.full_name", read_only=True, default="")

    class Meta:
        model = Report
        fields = [
            "id",
            "reporter",
            "reporter_name",
            "reporter_email",
            "target_type",
            "target_id",
            "reason",
            "details",
            "status",
            "admin_notes",
            "resolved_by",
            "resolved_by_name",
            "resolved_at",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "reporter", "resolved_by", "resolved_at", "created_at", "updated_at"]


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["id", "name", "email", "subject", "message", "created_at"]
        read_only_fields = ["id", "created_at"]
