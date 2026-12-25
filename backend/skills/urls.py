from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import SkillCategoryViewSet, SkillViewSet

router = DefaultRouter()
router.register("categories", SkillCategoryViewSet, basename="skill-categories")
router.register("", SkillViewSet, basename="skills")

urlpatterns = [
    path("", include(router.urls)),
]
