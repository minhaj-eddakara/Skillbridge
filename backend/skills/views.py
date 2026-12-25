from django.db.models import Count, Q
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsAdminRole
from notifications.utils import notify_user
from .models import Skill, SkillCategory
from .serializers import SkillCategorySerializer, SkillSerializer


class SkillCategoryViewSet(viewsets.ModelViewSet):
    serializer_class = SkillCategorySerializer
    pagination_class = None

    def get_queryset(self):
        qs = SkillCategory.objects.annotate(
            skills_count=Count("skills", filter=Q(skills__is_approved=True), distinct=True),
            jobs_count=Count("jobs", filter=Q(jobs__status="open"), distinct=True),
        )
        if not (self.request.user.is_authenticated and self.request.user.role == "admin"):
            qs = qs.filter(is_active=True)
        return qs.order_by("name")

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        return [IsAdminRole()]


class SkillViewSet(viewsets.ModelViewSet):
    serializer_class = SkillSerializer
    search_fields = ["name", "category__name", "description"]
    filterset_fields = ["category", "is_approved", "is_custom"]
    ordering_fields = ["name", "created_at"]
    pagination_class = None

    def get_queryset(self):
        qs = Skill.objects.select_related("category", "created_by")
        user = self.request.user
        if user.is_authenticated and (user.role == "admin" or user.is_staff):
            return qs.order_by("name")
        if user.is_authenticated:
            return qs.filter(Q(is_approved=True) | Q(created_by=user)).order_by("name")
        return qs.filter(is_approved=True).order_by("name")

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        if self.action == "create":
            return [permissions.IsAuthenticated()]
        return [IsAdminRole()]

    def perform_create(self, serializer):
        is_admin = self.request.user.role == "admin" or self.request.user.is_staff
        serializer.save(
            created_by=self.request.user,
            is_custom=not is_admin,
            is_approved=is_admin,
        )

    @action(detail=True, methods=["post"], permission_classes=[IsAdminRole])
    def approve(self, request, pk=None):
        skill = self.get_object()
        skill.is_approved = True
        skill.save(update_fields=["is_approved", "updated_at"])
        if skill.created_by:
            notify_user(
                skill.created_by,
                title="Custom Skill Approved",
                message=f"Your suggested skill '{skill.name}' has been approved and added to the marketplace.",
                notification_type="verification",
                link="/student/skills",
            )
        return Response(self.get_serializer(skill).data)

    @action(detail=True, methods=["post"], permission_classes=[IsAdminRole])
    def reject(self, request, pk=None):
        skill = self.get_object()
        skill.is_approved = False
        skill.save(update_fields=["is_approved", "updated_at"])
        return Response(self.get_serializer(skill).data, status=status.HTTP_200_OK)
