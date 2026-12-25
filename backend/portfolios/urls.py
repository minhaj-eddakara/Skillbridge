from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import PortfolioViewSet

router = DefaultRouter()
router.register("", PortfolioViewSet, basename="portfolios")

urlpatterns = [
    path("", include(router.urls)),
]
