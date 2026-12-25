from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    AdminAnalyticsView,
    AdminUsersView,
    ContactMessageView,
    PublicPlatformStatsView,
    ReportViewSet,
)

router = DefaultRouter()
router.register("", ReportViewSet, basename="reports")

urlpatterns = [
    path("contact/", ContactMessageView.as_view(), name="contact-message"),
    path("public-stats/", PublicPlatformStatsView.as_view(), name="public-stats"),
    path("admin/analytics/", AdminAnalyticsView.as_view(), name="admin-analytics"),
    path("admin/users/", AdminUsersView.as_view(), name="admin-users"),
    path("", include(router.urls)),
]
