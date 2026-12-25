from django.db import models


class Job(models.Model):
    class WorkMode(models.TextChoices):
        REMOTE = "remote", "Remote"
        ONSITE = "onsite", "On-Site"
        HYBRID = "hybrid", "Hybrid"

    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        OPEN = "open", "Open"
        IN_PROGRESS = "in_progress", "In Progress"
        COMPLETED = "completed", "Completed"
        CLOSED = "closed", "Closed"
        FLAGGED = "flagged", "Flagged for Review"

    class BudgetType(models.TextChoices):
        FIXED = "fixed", "Fixed Project"
        HOURLY = "hourly", "Hourly"

    business = models.ForeignKey(
        "businesses.BusinessProfile",
        on_delete=models.CASCADE,
        related_name="jobs",
    )
    category = models.ForeignKey(
        "skills.SkillCategory",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="jobs",
    )
    title = models.CharField(max_length=200, db_index=True)
    description = models.TextField()
    deliverables = models.TextField(blank=True, default="")
    budget = models.DecimalField(max_digits=12, decimal_places=2, db_index=True)
    budget_type = models.CharField(
        max_length=20,
        choices=BudgetType.choices,
        default=BudgetType.FIXED,
    )
    currency = models.CharField(max_length=10, default="INR")
    location = models.CharField(max_length=120, blank=True, default="", db_index=True)
    district = models.CharField(max_length=80, blank=True, default="", db_index=True)
    state = models.CharField(max_length=80, default="Kerala")
    work_mode = models.CharField(
        max_length=20,
        choices=WorkMode.choices,
        default=WorkMode.REMOTE,
        db_index=True,
    )
    duration_estimate = models.CharField(max_length=80, blank=True, default="1-2 weeks")
    deadline = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.OPEN,
        db_index=True,
    )
    is_featured = models.BooleanField(default=False)
    is_demo = models.BooleanField(default=False, db_index=True)
    views_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "sb_jobs"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "work_mode"]),
            models.Index(fields=["category", "status"]),
            models.Index(fields=["district", "status"]),
        ]

    def __str__(self):
        return f"{self.title} - {self.business.company_name}"


class JobRequirement(models.Model):
    class Proficiency(models.IntegerChoices):
        BEGINNER = 1, "Beginner"
        INTERMEDIATE = 2, "Intermediate"
        ADVANCED = 3, "Advanced"
        EXPERT = 4, "Expert"

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="requirements",
    )
    skill = models.ForeignKey(
        "skills.Skill",
        on_delete=models.CASCADE,
        related_name="job_requirements",
    )
    required_proficiency = models.PositiveSmallIntegerField(
        choices=Proficiency.choices,
        default=Proficiency.INTERMEDIATE,
    )
    is_mandatory = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "sb_job_requirements"
        constraints = [
            models.UniqueConstraint(
                fields=["job", "skill"], name="unique_job_skill_requirement"
            )
        ]

    def __str__(self):
        return f"{self.job.title} requires {self.skill.name} (L{self.required_proficiency})"
