from django.conf import settings
from django.db import models


class Report(models.Model):
    class TargetType(models.TextChoices):
        JOB = "job", "Job Listing"
        REVIEW = "review", "Review"
        USER = "user", "User Account"
        CERTIFICATE = "certificate", "Certificate"

    class Status(models.TextChoices):
        OPEN = "open", "Open"
        REVIEWING = "reviewing", "Under Review"
        RESOLVED = "resolved", "Resolved"
        DISMISSED = "dismissed", "Dismissed"

    reporter = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="reports_filed",
    )
    target_type = models.CharField(
        max_length=30,
        choices=TargetType.choices,
        db_index=True,
    )
    target_id = models.PositiveIntegerField()
    reason = models.CharField(max_length=150)
    details = models.TextField(blank=True, default="")
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.OPEN,
        db_index=True,
    )
    admin_notes = models.TextField(blank=True, default="")
    resolved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reports_resolved",
    )
    resolved_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "sb_reports"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["target_type", "target_id"]),
            models.Index(fields=["status"]),
        ]

    def __str__(self):
        return f"Report({self.target_type}#{self.target_id}) - {self.status}"


class ContactMessage(models.Model):
    name = models.CharField(max_length=120)
    email = models.EmailField()
    subject = models.CharField(max_length=200)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "sb_contact_messages"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Contact({self.email}): {self.subject}"
