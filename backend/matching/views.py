from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsBusinessOrAdmin, IsStudent
from businesses.models import BusinessProfile
from jobs.models import Job
from jobs.serializers import JobSerializer
from students.models import StudentProfile
from students.serializers import StudentPublicProfileSerializer
from .engine import compute_match, rank_jobs_for_student, rank_students_for_job


class RecommendedJobsView(APIView):
    permission_classes = [IsStudent]

    def get(self, request):
        student, _ = StudentProfile.objects.get_or_create(user=request.user)
        limit = min(int(request.query_params.get("limit", 15)), 50)
        jobs_qs = Job.objects.filter(status="open")

        # Exclude jobs student already applied to if requested
        if request.query_params.get("exclude_applied") in ("1", "true"):
            applied_ids = student.applications.exclude(status="withdrawn").values_list("job_id", flat=True)
            jobs_qs = jobs_qs.exclude(id__in=applied_ids)

        ranked = rank_jobs_for_student(student, jobs_qs, limit=limit)
        data = []
        for job, match in ranked:
            job_data = JobSerializer(job, context={"request": request}).data
            job_data["match"] = match
            data.append(job_data)

        return Response(
            {
                "count": len(data),
                "algorithm": "Weighted Multi-Factor + TF-IDF Cosine Similarity",
                "formula": "Match = 0.50*S + 0.20*P + 0.15*V + 0.10*A + 0.05*L",
                "results": data,
            }
        )


class RecommendedStudentsView(APIView):
    permission_classes = [IsBusinessOrAdmin]

    def get(self, request):
        job_id = request.query_params.get("job_id")
        limit = min(int(request.query_params.get("limit", 15)), 50)

        if job_id:
            job = get_object_or_404(Job, pk=job_id)
            if request.user.role == "business" and job.business.user_id != request.user.id:
                return Response(
                    {"error": True, "message": "You can only view recommendations for your own jobs."},
                    status=status.HTTP_403_FORBIDDEN,
                )
        else:
            if request.user.role == "business":
                bp, _ = BusinessProfile.objects.get_or_create(
                    user=request.user, defaults={"company_name": request.user.full_name}
                )
                job = Job.objects.filter(business=bp, status__in=["open", "in_progress"]).order_by("-created_at").first()
            else:
                job = Job.objects.filter(status="open").order_by("-created_at").first()

        if not job:
            return Response(
                {
                    "count": 0,
                    "job": None,
                    "results": [],
                    "message": "Post an open job to receive AI candidate recommendations.",
                }
            )

        students_qs = StudentProfile.objects.filter(user__is_active=True)
        ranked = rank_students_for_job(job, students_qs, limit=limit)
        results = []
        for student, match in ranked:
            s_data = StudentPublicProfileSerializer(student, context={"request": request}).data
            s_data["match"] = match
            results.append(s_data)

        return Response(
            {
                "count": len(results),
                "job": {"id": job.id, "title": job.title, "district": job.district, "work_mode": job.work_mode},
                "algorithm": "Weighted Multi-Factor + TF-IDF Cosine Similarity",
                "formula": "Match = 0.50*S + 0.20*P + 0.15*V + 0.10*A + 0.05*L",
                "results": results,
            }
        )


class MatchScoreDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, job_id):
        job = get_object_or_404(
            Job.objects.select_related("business", "category").prefetch_related("requirements__skill__category"),
            pk=job_id,
        )
        student_id = request.query_params.get("student_id")

        if request.user.role == "student":
            student, _ = StudentProfile.objects.get_or_create(user=request.user)
        elif request.user.role in ("business", "admin") and student_id:
            if request.user.role == "business" and job.business.user_id != request.user.id:
                return Response(
                    {"error": True, "message": "Forbidden."}, status=status.HTTP_403_FORBIDDEN
                )
            student = get_object_or_404(StudentProfile, pk=student_id)
        else:
            return Response(
                {"error": True, "message": "Specify a student_id or sign in as a student."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        match = compute_match(student, job)
        return Response(
            {
                "job_id": job.id,
                "job_title": job.title,
                "student_id": student.id,
                "student_name": student.user.full_name,
                **match,
            }
        )
