from django.db import models
from config.validators import validate_image_file


class Portfolio(models.Model):
    student = models.ForeignKey(
        "students.StudentProfile",
        on_delete=models.CASCADE,
        related_name="portfolios",
    )
    title = models.CharField(max_length=180)
    description = models.TextField()
    image = models.ImageField(
        upload_to="portfolios/",
        blank=True,
        null=True,
        validators=[validate_image_file],
    )
    project_url = models.URLField(blank=True, default="")
    github_url = models.URLField(blank=True, default="")
    technologies = models.JSONField(default=list, blank=True)
    skills = models.ManyToManyField(
        "skills.Skill",
        blank=True,
        related_name="portfolio_items",
    )
    completed_job = models.ForeignKey(
        "jobs.Job",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="portfolio_entries",
    )
    is_public = models.BooleanField(default=True, db_index=True)
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "sb_portfolios"
        ordering = ["-is_featured", "-created_at"]

    def __str__(self):
        return f"{self.title} by {self.student.user.full_name}"
