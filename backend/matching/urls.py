from django.urls import path
from .views import MatchScoreDetailView, RecommendedJobsView, RecommendedStudentsView

urlpatterns = [
    path("recommended-jobs/", RecommendedJobsView.as_view(), name="matching-recommended-jobs"),
    path("recommended-students/", RecommendedStudentsView.as_view(), name="matching-recommended-students"),
    path("score/<int:job_id>/", MatchScoreDetailView.as_view(), name="matching-score"),
]
