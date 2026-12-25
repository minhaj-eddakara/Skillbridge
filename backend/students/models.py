from django.conf import settings
from django.db import models
from config.validators import validate_certificate_file, validate_image_file


class StudentProfile(models.Model):
    class Availability(models.TextChoices):
        AVAILABLE_NOW = "available_now", "Available Immediately"
        PART_TIME = "part_time", "Part-Time (Weekends / Evenings)"
        FULL_TIME = "full_time", "Full-Time"
        FLEXIBLE = "flexible", "Flexible"
        UNAVAILABLE = "unavailable", "Currently Unavailable"

    class WorkPreference(models.TextChoices):
        REMOTE = "remote", "Remote"
        ONSITE = "onsite", "On-Site"
        HYBRID = "hybrid", "Hybrid"
        ANY = "any", "Any"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="student_profile",
    )
    avatar = models.ImageField(
        upload_to="avatars/students/",
        blank=True,
        null=True,
        validators=[validate_image_file],
    )
    headline = models.CharField(max_length=180, blank=True, default="")
    bio = models.TextField(blank=True, default="")
    education = models.CharField(max_length=200, blank=True, default="")
    institution = models.CharField(max_length=200, blank=True, default="")
    graduation_year = models.PositiveIntegerField(null=True, blank=True)
    experience_summary = models.TextField(blank=True, default="")
    location = models.CharField(max_length=120, blank=True, default="", db_index=True)
    district = models.CharField(max_length=80, blank=True, default="", db_index=True)
    state = models.CharField(max_length=80, default="Kerala")
    availability = models.CharField(
        max_length=20,
        choices=Availability.choices,
        default=Availability.FLEXIBLE,
        db_index=True,
    )
    work_preference = models.CharField(
        max_length=20,
        choices=WorkPreference.choices,
        default=WorkPreference.ANY,
    )
    expected_hourly_rate = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True
    )
    github_url = models.URLField(blank=True, default="")
    linkedin_url = models.URLField(blank=True, default="")
    website_url = models.URLField(blank=True, default="")
    is_portfolio_public = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "sb_student_profiles"
        ordering = ["-created_at"]

    def __str__(self):
        return f"StudentProfile({self.user.full_name})"

    def calculate_profile_completion(self):
        checks = [
            bool(self.user.full_name),
            bool(self.headline),
            bool(self.bio),
            bool(self.education),
            bool(self.institution),
            bool(self.district or self.location),
            bool(self.availability and self.availability != self.Availability.UNAVAILABLE),
            bool(self.github_url or self.linkedin_url or self.website_url),
            self.student_skills.exists(),
            self.portfolios.exists(),
        ]
        return int(round((sum(checks) / len(checks)) * 100))


class StudentSkill(models.Model):
    class Proficiency(models.IntegerChoices):
        BEGINNER = 1, "Beginner"
        INTERMEDIATE = 2, "Intermediate"
        ADVANCED = 3, "Advanced"
        EXPERT = 4, "Expert"

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.CASCADE,
        related_name="student_skills",
    )
    skill = models.ForeignKey(
        "skills.Skill",
        on_delete=models.CASCADE,
        related_name="student_entries",
    )
    proficiency = models.PositiveSmallIntegerField(
        choices=Proficiency.choices,
        default=Proficiency.INTERMEDIATE,
    )
    years_experience = models.DecimalField(max_digits=4, decimal_places=1, default=0.5)
    is_verified = models.BooleanField(default=False, db_index=True)
    verified_source = models.CharField(
        max_length=30,
        blank=True,
        default="",
        help_text="assessment | certificate | none",
    )
    verified_score = models.DecimalField(
        max_digits=5, decimal_places=2, null=True, blank=True
    )
    verified_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "sb_student_skills"
        constraints = [
            models.UniqueConstraint(
                fields=["student", "skill"], name="unique_student_skill"
            )
        ]
        indexes = [
            models.Index(fields=["skill", "is_verified"]),
        ]

    def __str__(self):
        status = "Verified" if self.is_verified else "Self-declared"
        return f"{self.student.user.full_name} - {self.skill.name} ({status})"


class Certificate(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending Verification"
        APPROVED = "approved", "Verified"
        REJECTED = "rejected", "Rejected"

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.CASCADE,
        related_name="certificates",
    )
    skill = models.ForeignKey(
        "skills.Skill",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="certificates",
    )
    title = models.CharField(max_length=200)
    issuer = models.CharField(max_length=150)
    issue_date = models.DateField(null=True, blank=True)
    credential_url = models.URLField(blank=True, default="")
    file = models.FileField(
        upload_to="certificates/",
        blank=True,
        null=True,
        validators=[validate_certificate_file],
    )
    verification_status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    rejection_reason = models.TextField(blank=True, default="")
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="verified_certificates",
    )
    verified_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "sb_certificates"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} - {self.student.user.full_name} ({self.verification_status})"
