from django.conf import settings
from django.db import models
from config.validators import validate_image_file


class BusinessProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="business_profile",
    )
    company_name = models.CharField(max_length=180, db_index=True)
    logo = models.ImageField(
        upload_to="avatars/businesses/",
        blank=True,
        null=True,
        validators=[validate_image_file],
    )
    industry = models.CharField(max_length=120, blank=True, default="")
    description = models.TextField(blank=True, default="")
    location = models.CharField(max_length=120, blank=True, default="", db_index=True)
    district = models.CharField(max_length=80, blank=True, default="", db_index=True)
    state = models.CharField(max_length=80, default="Kerala")
    contact_email = models.EmailField(blank=True, default="")
    contact_phone = models.CharField(max_length=20, blank=True, default="")
    website_url = models.URLField(blank=True, default="")
    team_size = models.CharField(max_length=50, blank=True, default="1-10")
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "sb_business_profiles"
        ordering = ["-created_at"]

    def __str__(self):
        return self.company_name
