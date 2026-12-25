import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Users, Star, ExternalLink } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { EmptyState, MatchScoreBadge, Modal, PageHeader, PageLoader, StarRating, VerifiedBadge } from "../../components/UI";
import { APPLICATION_STATUS_MAP, formatCurrency, timeAgo } from "../../utils/constants";

export default function ApplicantsPage() {
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobFilter, setJobFilter] = useState(params.get("job") || "");
  const [statusFilter, setStatusFilter] = useState("");
  const [reviewApp, setReviewApp] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const q = { page_size: 50, ordering: "-match_score" };
      if (jobFilter) q.job = jobFilter;
      if (statusFilter) q.status = statusFilter;
      const [jRes, aRes] = await Promise.all([
        api.get("/jobs/?mine=true&page_size=50"),
        api.get("/applications/", { params: q }),
      ]);
      setJobs(jRes.data.results || []);
      setApps(aRes.data.results || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [jobFilter, statusFilter]);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/applications/${id}/`, { status });
      toast.success(`Applicant updated to ${status.replace("_", " ")}.`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post("/reviews/", {
        job: reviewApp.job,
        reviewee: reviewApp.student_user_id,
        rating,
        comment,
      });
      toast.success("Review submitted!");
      setReviewApp(null);
      setComment("");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader text="Loading applicants..." />;

  return (
    <div className="space-y-6">
      <PageHeader title="Applicants" subtitle="Review AI match scores, shortlist candidates, and manage hiring status." />

      <div className="sb-card p-4 flex flex-wrap gap-3">
        <select
          className="sb-input max-w-xs"
          value={jobFilter}
          onChange={(e) => {
            setJobFilter(e.target.value);
            if (e.target.value) setParams({ job: e.target.value });
            else setParams({});
          }}
        >
          <option value="">All My Jobs</option>
          {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
        </select>
        <select className="sb-input max-w-xs" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {Object.entries(APPLICATION_STATUS_MAP).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {apps.length === 0 ? (
        <EmptyState icon={Users} title="No applicants found" description="Try adjusting filters or check AI Recommended Talent for proactive outreach." />
      ) : (
        <div className="space-y-4">
          {apps.map((a) => {
            const st = APPLICATION_STATUS_MAP[a.status] || APPLICATION_STATUS_MAP.pending;
            return (
              <div key={a.id} className="sb-card p-5 space-y-3">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={`/portfolio/${a.student}`} className="text-base font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-cyan-400 inline-flex items-center gap-1">
                        {a.student_name} <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${st.cls}`}>{st.label}</span>
                      {a.match_score && <MatchScoreBadge score={a.match_score} />}
                      {a.student_verified_skills > 0 && <VerifiedBadge label={`${a.student_verified_skills} verified`} />}
                    </div>
                    <p className="text-xs text-slate-500">
                      Applied for <strong>{a.job_title}</strong> • {a.student_district} • Proposed {formatCurrency(a.proposed_budget || a.job_budget)} • {timeAgo(a.created_at)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {a.status !== "shortlisted" && a.status !== "accepted" && a.status !== "completed" && a.status !== "rejected" && (
                      <button onClick={() => updateStatus(a.id, "shortlisted")} className="sb-btn-secondary py-1.5 px-3 text-xs">Shortlist</button>
                    )}
                    {["pending", "under_review", "shortlisted"].includes(a.status) && (
                      <>
                        <button onClick={() => updateStatus(a.id, "accepted")} className="sb-btn-primary py-1.5 px-3 text-xs">Accept</button>
                        <button onClick={() => updateStatus(a.id, "rejected")} className="sb-btn-danger py-1.5 px-3 text-xs">Reject</button>
                      </>
                    )}
                    {a.status === "accepted" && (
                      <button onClick={() => updateStatus(a.id, "completed")} className="sb-btn-primary py-1.5 px-3 text-xs">Mark Completed</button>
                    )}
                    {a.status === "completed" && !a.has_reviewed && (
                      <button onClick={() => setReviewApp(a)} className="sb-btn-primary py-1.5 px-3 text-xs">
                        <Star className="w-3.5 h-3.5" /> Rate Student
                      </button>
                    )}
                  </div>
                </div>
                {a.cover_letter && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl">
                    "{a.cover_letter}"
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal open={Boolean(reviewApp)} onClose={() => setReviewApp(null)} title={`Review ${reviewApp?.student_name || ""}`}>
        <form onSubmit={submitReview} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">Rating</label>
            <StarRating value={rating} onChange={setRating} size={26} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Feedback</label>
            <textarea rows={3} required className="sb-input mt-1" value={comment} onChange={(e) => setComment(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReviewApp(null)} className="sb-btn-secondary">Cancel</button>
            <button type="submit" className="sb-btn-primary">Submit Review</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
