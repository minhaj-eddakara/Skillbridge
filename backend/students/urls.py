from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    CertificateViewSet,
    StudentDashboardStatsView,
    StudentDetailPublicView,
    StudentListView,
    StudentMyProfileView,
    StudentPortfolioQuickView,
    StudentSkillViewSet,
)

router = DefaultRouter()
router.register("skills", StudentSkillViewSet, basename="student-skills")
router.register("certificates", CertificateViewSet, basename="student-certificates")

urlpatterns = [
    path("", StudentListView.as_view(), name="students-list"),
    path("profile/", StudentMyProfileView.as_view(), name="student-my-profile"),
    path("dashboard/", StudentDashboardStatsView.as_view(), name="student-dashboard"),
    path("portfolio/", StudentPortfolioQuickView.as_view(), name="student-portfolio-quick"),
    path("<int:pk>/", StudentDetailPublicView.as_view(), name="student-public-detail"),
    path("", include(router.urls)),
]
