from rest_framework import permissions, viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from students.models import StudentProfile
from .models import Portfolio
from .serializers import PortfolioSerializer


class PortfolioViewSet(viewsets.ModelViewSet):
    serializer_class = PortfolioSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    filterset_fields = ["student", "is_public", "is_featured"]
    search_fields = ["title", "description"]

    def get_queryset(self):
        qs = Portfolio.objects.select_related("student__user").prefetch_related("skills")
        user = self.request.user
        if self.request.query_params.get("mine") in ("1", "true") and user.is_authenticated and user.role == "student":
            profile, _ = StudentProfile.objects.get_or_create(user=user)
            return qs.filter(student=profile)
        if user.is_authenticated and (user.role == "admin" or user.is_staff):
            return qs
        if user.is_authenticated and user.role == "student":
            profile, _ = StudentProfile.objects.get_or_create(user=user)
            from django.db.models import Q
            return qs.filter(Q(is_public=True) | Q(student=profile))
        return qs.filter(is_public=True)

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        if self.request.user.role != "student":
            raise PermissionDenied("Only students can create portfolio items.")
        profile, _ = StudentProfile.objects.get_or_create(user=self.request.user)
        serializer.save(student=profile)

    def perform_update(self, serializer):
        if serializer.instance.student.user_id != self.request.user.id and self.request.user.role != "admin":
            raise PermissionDenied("You can only edit your own portfolio items.")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.student.user_id != self.request.user.id and self.request.user.role != "admin":
            raise PermissionDenied("You can only delete your own portfolio items.")
        instance.delete()
