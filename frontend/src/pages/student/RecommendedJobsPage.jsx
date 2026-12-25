import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { EmptyState, PageHeader, PageLoader, MatchBreakdownBar } from "../../components/UI";
import JobCard from "../../components/JobCard";

export default function RecommendedJobsPage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [excludeApplied, setExcludeApplied] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get(`/matching/recommended-jobs/?limit=18&exclude_applied=${excludeApplied}`)
      .then((r) => setData(r.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [excludeApplied]);

  if (loading) return <PageLoader text="Running AI matching engine..." />;

  const results = data?.results || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI-Recommended Jobs"
        subtitle={data?.formula || "Match = 0.50*S + 0.20*P + 0.15*V + 0.10*A + 0.05*L"}
        action={
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
            <input type="checkbox" checked={excludeApplied} onChange={(e) => setExcludeApplied(e.target.checked)} />
            Hide already applied
          </label>
        }
      />

      {results.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No recommendations available yet"
          description="Add skills and portfolio projects to receive personalized AI job matches."
        />
      ) : (
        <div className="space-y-6">
          {/* Highlight top match breakdown */}
          {results[0]?.match && (
            <div className="sb-card p-6 border-blue-200 dark:border-blue-800/70 grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                  <Sparkles className="w-3.5 h-3.5" /> #1 Top Match Score Breakdown
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">{results[0].title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{results[0].match.explanation}</p>
                {results[0].match.missing_skills?.length > 0 && (
                  <p className="text-xs text-amber-700 dark:text-amber-300 mt-3">
                    <strong>Missing skills:</strong> {results[0].match.missing_skills.join(", ")}
                  </p>
                )}
              </div>
              <MatchBreakdownBar components={results[0].match.components} />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {results.map((job) => (
              <JobCard key={job.id} job={job} match={job.match} detailBasePath="/student/jobs" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
