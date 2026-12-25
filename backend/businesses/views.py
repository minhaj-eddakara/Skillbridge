from rest_framework import generics, permissions
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsBusiness
from applications.models import Application
from jobs.models import Job
from notifications.models import Notification
from .models import BusinessProfile
from .serializers import BusinessProfileSerializer


def _get_or_create_business_profile(user):
    profile, _ = BusinessProfile.objects.get_or_create(
        user=user, defaults={"company_name": user.full_name or user.email}
    )
    return profile


class BusinessListView(generics.ListAPIView):
    queryset = BusinessProfile.objects.select_related("user").filter(user__is_active=True)
    serializer_class = BusinessProfileSerializer
    permission_classes = [permissions.AllowAny]
    search_fields = ["company_name", "industry", "district", "location"]
    filterset_fields = ["district", "industry", "is_verified"]


class BusinessMyProfileView(APIView):
    permission_classes = [IsBusiness]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get(self, request):
        profile = _get_or_create_business_profile(request.user)
        return Response(BusinessProfileSerializer(profile, context={"request": request}).data)

    def put(self, request):
        profile = _get_or_create_business_profile(request.user)
        serializer = BusinessProfileSerializer(
            profile, data=request.data, partial=True, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def patch(self, request):
        return self.put(request)


class BusinessDashboardStatsView(APIView):
    permission_classes = [IsBusiness]

    def get(self, request):
        profile = _get_or_create_business_profile(request.user)
        jobs = Job.objects.filter(business=profile)
        apps = Application.objects.filter(job__business=profile)
        return Response(
            {
                "total_jobs": jobs.count(),
                "active_jobs": jobs.filter(status__in=["open", "in_progress"]).count(),
                "completed_jobs": jobs.filter(status="completed").count(),
                "total_applicants": apps.exclude(status="withdrawn").count(),
                "pending_applicants": apps.filter(status__in=["pending", "under_review"]).count(),
                "shortlisted_candidates": apps.filter(status="shortlisted").count(),
                "accepted_candidates": apps.filter(status="accepted").count(),
                "completed_applications": apps.filter(status="completed").count(),
                "unread_notifications": Notification.objects.filter(user=request.user, is_read=False).count(),
            }
        )
