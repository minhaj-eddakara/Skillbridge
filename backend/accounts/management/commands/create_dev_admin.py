import os
from django.core.management.base import BaseCommand, CommandError
from accounts.models import User


class Command(BaseCommand):
    help = "Create a development-only admin account from environment variables."

    def handle(self, *args, **options):
        email = os.getenv("DEV_ADMIN_EMAIL", "").strip().lower()
        password = os.getenv("DEV_ADMIN_PASSWORD", "")
        full_name = os.getenv("DEV_ADMIN_NAME", "SkillBridge Admin").strip()

        if not email or not password:
            raise CommandError(
                "DEV_ADMIN_EMAIL and DEV_ADMIN_PASSWORD environment variables must be set."
            )

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "username": email,
                "full_name": full_name,
                "role": User.Role.ADMIN,
                "is_staff": True,
                "is_superuser": True,
                "is_demo": True,
            },
        )
        if not created:
            user.full_name = full_name
            user.role = User.Role.ADMIN
            user.is_staff = True
            user.is_superuser = True
            user.set_password(password)
            user.save()
            self.stdout.write(self.style.WARNING(f"Updated dev admin account: {email}"))
        else:
            user.set_password(password)
            user.save()
            self.stdout.write(self.style.SUCCESS(f"Created dev admin account: {email}"))
