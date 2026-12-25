import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Star } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { EmptyState, MatchScoreBadge, Modal, PageHeader, PageLoader, StarRating } from "../../components/UI";
import { APPLICATION_STATUS_MAP, formatCurrency, formatDate } from "../../utils/constants";

export default function StudentApplicationsPage() {
  const toast = useToast();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewApp, setReviewApp] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/applications/?page_size=50");
      setApps(data.results || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const withdraw = async (id) => {
    try {
      await api.patch(`/applications/${id}/`, { status: "withdrawn" });
      toast.success("Application withdrawn.");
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
        reviewee: reviewApp.business_user_id,
        rating,
        comment,
      });
      toast.success("Thank you for reviewing the business!");
      setReviewApp(null);
      setComment("");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader text="Loading applications..." />;

  return (
    <div>
      <PageHeader
        title="My Applications"
        subtitle="Track every application from submission through completion and review."
        action={<Link to="/student/jobs" className="sb-btn-primary">Browse More Jobs</Link>}
      />

      {apps.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No applications yet"
          description="Explore open micro-jobs and apply to opportunities that match your skills."
          action={<Link to="/student/recommended" className="sb-btn-primary">See Recommended Jobs</Link>}
        />
      ) : (
        <div className="space-y-4">
          {apps.map((a) => {
            const st = APPLICATION_STATUS_MAP[a.status] || APPLICATION_STATUS_MAP.pending;
            return (
              <div key={a.id} className="sb-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/student/jobs/${a.job}`} className="text-base font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-cyan-400">
                      {a.job_title}
                    </Link>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${st.cls}`}>{st.label}</span>
                    {a.match_score && <MatchScoreBadge score={a.match_score} />}
                  </div>
                  <p className="text-xs text-slate-500">
                    {a.business_name} • {a.job_district} • Budget {formatCurrency(a.proposed_budget || a.job_budget)} • Applied {formatDate(a.created_at)}
                  </p>
                  {a.business_notes && (
                    <p className="text-xs text-blue-700 dark:text-cyan-300 bg-blue-50/70 dark:bg-blue-950/30 px-3 py-1.5 rounded-lg inline-block mt-1">
                      Note: {a.business_notes}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {["pending", "under_review"].includes(a.status) && (
                    <button onClick={() => withdraw(a.id)} className="sb-btn-secondary py-1.5 px-3 text-xs">Withdraw</button>
                  )}
                  {a.status === "completed" && !a.has_reviewed && (
                    <button onClick={() => setReviewApp(a)} className="sb-btn-primary py-1.5 px-3 text-xs">
                      <Star className="w-3.5 h-3.5" /> Leave Review
                    </button>
                  )}
                  {a.status === "completed" && a.has_reviewed && (
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Reviewed ✓</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={Boolean(reviewApp)} onClose={() => setReviewApp(null)} title={`Review ${reviewApp?.business_name || ""}`}>
        <form onSubmit={submitReview} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">Rating</label>
            <StarRating value={rating} onChange={setRating} size={26} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Feedback</label>
            <textarea rows={3} required className="sb-input mt-1" placeholder="Share your experience working on this micro-job..." value={comment} onChange={(e) => setComment(e.target.value)} />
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
