import React, { useEffect, useState } from "react";
import { Star, EyeOff, RotateCcw } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { EmptyState, PageHeader, PageLoader, StarRating } from "../../components/UI";
import { formatDate } from "../../utils/constants";

export default function AdminReviewsPage() {
  const toast = useToast();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/reviews/?page_size=50");
      setReviews(data.results || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const moderate = async (id, action) => {
    try {
      await api.post(`/reviews/${id}/moderate/`, { action });
      toast.success("Review moderation updated.");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader text="Loading reviews..." />;

  return (
    <div>
      <PageHeader title="Manage Reviews" subtitle="Monitor completed-job feedback and hide inappropriate reviews." />
      {reviews.length === 0 ? (
        <EmptyState icon={Star} title="No reviews yet" />
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="sb-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold">{r.job_title}</span>
                  <StarRating value={r.rating} size={14} />
                  {r.is_flagged && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">Flagged</span>}
                  {r.is_hidden && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">Hidden</span>}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{r.comment}</p>
                <p className="text-xs text-slate-400">{r.reviewer_name} → {r.reviewee_name} • {formatDate(r.created_at)}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                {!r.is_hidden ? (
                  <button onClick={() => moderate(r.id, "hide")} className="sb-btn-danger py-1.5 px-3 text-xs"><EyeOff className="w-3.5 h-3.5" /> Hide</button>
                ) : (
                  <button onClick={() => moderate(r.id, "restore")} className="sb-btn-secondary py-1.5 px-3 text-xs"><RotateCcw className="w-3.5 h-3.5" /> Restore</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
