"""
SKILLBRIDGE AI Job Matching Engine

Implements the weighted multi-factor scoring model using only job-relevant
skills, proficiency, portfolio content (TF-IDF + cosine similarity via
scikit-learn), availability, and location/work-mode compatibility.

Formula:
    Match Score = (S * 0.50) + (P * 0.20) + (V * 0.15) + (A * 0.10) + (L * 0.05)

All component scores are normalized to [0, 100].
No sensitive personal characteristics are ever accessed or used.
"""

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

WEIGHT_SKILL_OVERLAP = 0.50
WEIGHT_PROFICIENCY = 0.20
WEIGHT_PORTFOLIO = 0.15
WEIGHT_AVAILABILITY = 0.10
WEIGHT_LOCATION = 0.05


def _tfidf_similarity(text_a: str, text_b: str) -> float:
    """Return cosine similarity in [0.0, 1.0] between two non-empty texts."""
    a = (text_a or "").strip()
    b = (text_b or "").strip()
    if not a or not b:
        return 0.0
    try:
        vectorizer = TfidfVectorizer(
            stop_words="english",
            ngram_range=(1, 2),
            sublinear_tf=True,
        )
        matrix = vectorizer.fit_transform([a, b])
        sim = float(cosine_similarity(matrix[0:1], matrix[1:2])[0][0])
        return max(0.0, min(1.0, sim))
    except ValueError:
        return 0.0


def _compute_availability_score(student_availability: str) -> float:
    scores = {
        "available_now": 100.0,
        "full_time": 95.0,
        "flexible": 88.0,
        "part_time": 75.0,
        "unavailable": 10.0,
    }
    return scores.get(student_availability, 70.0)


def _compute_location_score(student, job) -> float:
    if job.work_mode == "remote":
        return 100.0

    student_district = (student.district or "").strip().lower()
    job_district = (job.district or "").strip().lower()
    student_location = (student.location or "").strip().lower()
    job_location = (job.location or "").strip().lower()
    student_state = (student.state or "").strip().lower()
    job_state = (job.state or "").strip().lower()

    same_district = bool(student_district and job_district and student_district == job_district)
    same_city = bool(student_location and job_location and student_location == job_location)
    same_state = bool(student_state and job_state and student_state == job_state)

    if job.work_mode == "hybrid":
        if same_district or same_city:
            return 100.0
        if same_state:
            return 75.0
        return 45.0

    # On-site
    if same_district or same_city:
        return 100.0
    if same_state:
        return 55.0
    return 20.0


def compute_match(student, job, student_skills=None, job_reqs=None, portfolios=None):
    """
    Calculate the detailed AI match between a StudentProfile and a Job.

    Optional pre-fetched iterables prevent N+1 queries when ranking lists.
    """
    if student_skills is None:
        student_skills = list(
            student.student_skills.select_related("skill", "skill__category").all()
        )
    if job_reqs is None:
        job_reqs = list(
            job.requirements.select_related("skill", "skill__category").all()
        )
    if portfolios is None:
        portfolios = list(
            student.portfolios.prefetch_related("skills").all()
        )

    student_skill_map = {ss.skill_id: ss for ss in student_skills}
    student_skill_names = [ss.skill.name for ss in student_skills]
    student_category_names = [ss.skill.category.name for ss in student_skills if ss.skill.category_id]

    job_text = " ".join(
        filter(
            None,
            [
                job.title,
                job.description,
                job.deliverables,
                job.category.name if job.category_id else "",
                " ".join(req.skill.name for req in job_reqs),
            ],
        )
    )

    matching_skills = []
    verified_matching_skills = []
    missing_skills = []
    proficiency_ratios = []

    # 1. Skill Overlap Score (S) - 50%
    if job_reqs:
        total_weight = 0.0
        matched_weight = 0.0
        for req in job_reqs:
            w = 1.4 if req.is_mandatory else 1.0
            total_weight += w
            ss = student_skill_map.get(req.skill_id)
            if ss:
                matched_weight += w
                matching_skills.append(req.skill.name)
                if ss.is_verified:
                    verified_matching_skills.append(req.skill.name)
                # Proficiency ratio vs required level (with small verification bonus)
                ratio = min(1.0, ss.proficiency / max(1, req.required_proficiency))
                if ss.is_verified:
                    ratio = min(1.0, ratio + 0.12)
                proficiency_ratios.append(ratio)
            else:
                missing_skills.append(req.skill.name)

        exact_overlap = (matched_weight / total_weight) * 100.0 if total_weight else 0.0

        # Blend exact overlap (85%) with TF-IDF semantic affinity (15%)
        student_skill_doc = " ".join(student_skill_names + student_category_names)
        semantic_sim = _tfidf_similarity(job_text, student_skill_doc) * 100.0
        S = min(100.0, (exact_overlap * 0.85) + (semantic_sim * 0.15))
    else:
        student_skill_doc = " ".join(student_skill_names + student_category_names)
        S = min(100.0, _tfidf_similarity(job_text, student_skill_doc) * 100.0)

    # 2. Skill Proficiency Score (P) - 20%
    if job_reqs and proficiency_ratios:
        avg_ratio = sum(proficiency_ratios) / len(proficiency_ratios)
        coverage = len(matching_skills) / len(job_reqs)
        # Scale by coverage slightly so 1 expert skill out of 5 required doesn't score 100 on P
        P = min(100.0, (avg_ratio * 0.7 + avg_ratio * coverage * 0.3) * 100.0)
    elif student_skills:
        avg_prof = sum(ss.proficiency for ss in student_skills) / (len(student_skills) * 4.0)
        P = min(100.0, avg_prof * 70.0)
    else:
        P = 0.0

    # 3. Portfolio Relevance Score (V) - 15%
    if portfolios:
        portfolio_parts = []
        portfolio_skill_ids = set()
        for p in portfolios:
            tech_str = " ".join(p.technologies) if isinstance(p.technologies, list) else str(p.technologies)
            portfolio_parts.append(f"{p.title} {p.description} {tech_str}")
            for sk in p.skills.all():
                portfolio_skill_ids.add(sk.id)
                portfolio_parts.append(sk.name)
        portfolio_doc = " ".join(portfolio_parts)
        tfidf_v = _tfidf_similarity(job_text, portfolio_doc)

        # Boost when portfolio explicitly links job-required skills
        if job_reqs:
            req_ids = {req.skill_id for req in job_reqs}
            skill_hit_ratio = len(req_ids & portfolio_skill_ids) / len(req_ids)
        else:
            skill_hit_ratio = 0.0

        # Scale TF-IDF similarity thoughtfully (typical strong match is ~0.3-0.7)
        scaled_tfidf = min(1.0, tfidf_v * 2.0)
        V = min(100.0, ((scaled_tfidf * 0.65) + (skill_hit_ratio * 0.35)) * 100.0)
    else:
        V = 0.0

    # 4. Availability Score (A) - 10%
    A = _compute_availability_score(student.availability)

    # 5. Location / Work-Mode Compatibility (L) - 5%
    L = _compute_location_score(student, job)

    match_score = (
        (S * WEIGHT_SKILL_OVERLAP)
        + (P * WEIGHT_PROFICIENCY)
        + (V * WEIGHT_PORTFOLIO)
        + (A * WEIGHT_AVAILABILITY)
        + (L * WEIGHT_LOCATION)
    )
    match_score = round(max(0.0, min(100.0, match_score)), 1)

    explanation_parts = []
    if matching_skills:
        explanation_parts.append(
            f"Matches {len(matching_skills)} of {len(job_reqs)} required skill(s): {', '.join(matching_skills[:4])}."
        )
    elif job_reqs:
        explanation_parts.append("No exact required skills matched yet; consider upskilling or adding related skills.")

    if verified_matching_skills:
        explanation_parts.append(
            f"Independently verified in: {', '.join(verified_matching_skills[:3])}."
        )

    if missing_skills:
        explanation_parts.append(f"Missing skill(s): {', '.join(missing_skills[:4])}.")

    if V >= 50:
        explanation_parts.append("Strong portfolio relevance based on project descriptions and tech stack.")
    elif V >= 25:
        explanation_parts.append("Moderate portfolio alignment with this project.")
    elif not portfolios:
        explanation_parts.append("No portfolio projects uploaded yet (15% score potential).")

    if job.work_mode == "remote":
        explanation_parts.append("Remote role matches any location.")
    elif L >= 90:
        explanation_parts.append(f"Location matches {job.district or job.location}.")
    elif L >= 55:
        explanation_parts.append("Same state (Kerala), workable for hybrid/on-site travel.")

    return {
        "match_score": match_score,
        "components": {
            "skill_overlap": round(S, 1),
            "proficiency": round(P, 1),
            "portfolio_relevance": round(V, 1),
            "availability": round(A, 1),
            "location": round(L, 1),
        },
        "weights": {
            "skill_overlap": 50,
            "proficiency": 20,
            "portfolio_relevance": 15,
            "availability": 10,
            "location": 5,
        },
        "matching_skills": matching_skills,
        "verified_matching_skills": verified_matching_skills,
        "missing_skills": missing_skills,
        "explanation": " ".join(explanation_parts),
    }


def rank_jobs_for_student(student, jobs_qs, limit=20):
    student_skills = list(
        student.student_skills.select_related("skill", "skill__category").all()
    )
    portfolios = list(student.portfolios.prefetch_related("skills").all())
    jobs = list(
        jobs_qs.select_related("business", "category").prefetch_related(
            "requirements__skill__category"
        )
    )
    results = []
    for job in jobs:
        job_reqs = list(job.requirements.all())
        match = compute_match(
            student,
            job,
            student_skills=student_skills,
            job_reqs=job_reqs,
            portfolios=portfolios,
        )
        results.append((job, match))
    results.sort(key=lambda item: item[1]["match_score"], reverse=True)
    return results[:limit]


def rank_students_for_job(job, students_qs, limit=20):
    job_reqs = list(
        job.requirements.select_related("skill", "skill__category").all()
    )
    students = list(
        students_qs.select_related("user").prefetch_related(
            "student_skills__skill__category",
            "portfolios__skills",
        )
    )
    results = []
    for student in students:
        s_skills = list(student.student_skills.all())
        s_ports = list(student.portfolios.all())
        match = compute_match(
            student,
            job,
            student_skills=s_skills,
            job_reqs=job_reqs,
            portfolios=s_ports,
        )
        results.append((student, match))
    results.sort(key=lambda item: item[1]["match_score"], reverse=True)
    return results[:limit]
