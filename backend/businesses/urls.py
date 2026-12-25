from django.urls import path
from .views import (
    BusinessDashboardStatsView,
    BusinessListView,
    BusinessMyProfileView,
)

urlpatterns = [
    path("", BusinessListView.as_view(), name="businesses-list"),
    path("profile/", BusinessMyProfileView.as_view(), name="business-my-profile"),
    path("dashboard/", BusinessDashboardStatsView.as_view(), name="business-dashboard"),
]
