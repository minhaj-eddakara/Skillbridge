import React, { useEffect, useState } from "react";
import { Star, Flag } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { EmptyState, PageHeader, PageLoader, StarRating } from "../../components/UI";
import { formatDate } from "../../utils/constants";

export default function BusinessReviewsPage() {
  const toast = useToast();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/reviews/?mine=true&page_size=50");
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

  const report = async (id) => {
    try {
      await api.post(`/reviews/${id}/report/`, { reason: "Flagged by business user" });
      toast.success("Review reported for moderator inspection.");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader text="Loading reviews..." />;

  return (
    <div>
      <PageHeader title="Reviews & Ratings" subtitle="Verified reviews from completed micro-jobs." />
      {reviews.length === 0 ? (
        <EmptyState icon={Star} title="No reviews yet" description="Reviews can be submitted once jobs are marked as completed." />
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="sb-card p-5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{r.job_title}</p>
                  <p className="text-xs text-slate-500">
                    {r.reviewer_name} → {r.reviewee_name} • {formatDate(r.created_at)}
                  </p>
                </div>
                <StarRating value={r.rating} />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">{r.comment}</p>
              {!r.is_flagged && (
                <button onClick={() => report(r.id)} className="text-xs text-slate-400 hover:text-rose-600 inline-flex items-center gap-1 pt-1">
                  <Flag className="w-3 h-3" /> Report review
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
