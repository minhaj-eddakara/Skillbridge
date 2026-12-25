from django.db import models


class Assessment(models.Model):
    skill = models.ForeignKey(
        "skills.Skill",
        on_delete=models.CASCADE,
        related_name="assessments",
    )
    title = models.CharField(max_length=180)
    description = models.TextField(blank=True, default="")
    pass_percentage = models.PositiveSmallIntegerField(default=70)
    duration_minutes = models.PositiveSmallIntegerField(default=15)
    difficulty = models.CharField(max_length=30, default="Intermediate")
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "sb_assessments"
        ordering = ["skill__name", "title"]

    def __str__(self):
        return f"{self.title} ({self.skill.name})"


class AssessmentQuestion(models.Model):
    assessment = models.ForeignKey(
        Assessment,
        on_delete=models.CASCADE,
        related_name="questions",
    )
    question_text = models.TextField()
    options = models.JSONField(help_text="List of answer option strings")
    correct_option_index = models.PositiveSmallIntegerField()
    explanation = models.TextField(blank=True, default="")
    points = models.PositiveSmallIntegerField(default=1)
    order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "sb_assessment_questions"
        ordering = ["order", "id"]

    def __str__(self):
        return f"Q{self.order}: {self.question_text[:60]}"


class AssessmentResult(models.Model):
    student = models.ForeignKey(
        "students.StudentProfile",
        on_delete=models.CASCADE,
        related_name="assessment_results",
    )
    assessment = models.ForeignKey(
        Assessment,
        on_delete=models.CASCADE,
        related_name="results",
    )
    score = models.PositiveIntegerField(default=0)
    total_points = models.PositiveIntegerField(default=0)
    percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    passed = models.BooleanField(default=False, db_index=True)
    answers = models.JSONField(default=dict, blank=True)
    taken_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "sb_assessment_results"
        ordering = ["-taken_at"]
        indexes = [
            models.Index(fields=["student", "assessment", "passed"]),
        ]

    def __str__(self):
        return f"{self.student.user.full_name} - {self.assessment.title}: {self.percentage}%"
