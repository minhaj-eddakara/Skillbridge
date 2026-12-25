from django.conf import settings
from django.db import models


class Notification(models.Model):
    class Type(models.TextChoices):
        JOB_RECOMMENDATION = "job_recommendation", "New Job Recommendation"
        APPLICATION_SUBMITTED = "application_submitted", "Application Submitted"
        APPLICATION_REVIEW = "application_review", "Application Under Review"
        APPLICATION_SHORTLISTED = "application_shortlisted", "Application Shortlisted"
        APPLICATION_ACCEPTED = "application_accepted", "Application Accepted"
        APPLICATION_REJECTED = "application_rejected", "Application Rejected"
        JOB_COMPLETED = "job_completed", "Job Completed"
        NEW_REVIEW = "new_review", "New Review"
        VERIFICATION = "verification", "Skill / Certificate Verification"
        SYSTEM = "system", "System Notice"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    title = models.CharField(max_length=180)
    message = models.TextField()
    notification_type = models.CharField(
        max_length=40,
        choices=Type.choices,
        default=Type.SYSTEM,
        db_index=True,
    )
    link = models.CharField(max_length=255, blank=True, default="")
    is_read = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "sb_notifications"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "is_read"]),
        ]

    def __str__(self):
        return f"Notification({self.user.email}): {self.title}"
