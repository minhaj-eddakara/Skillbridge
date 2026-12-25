import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Sparkles, MapPin, ExternalLink } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { EmptyState, MatchBreakdownBar, MatchScoreBadge, PageHeader, PageLoader, VerifiedBadge } from "../../components/UI";

export default function RecommendedStudentsPage() {
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(params.get("job") || "");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/jobs/?mine=true&page_size=50")
      .then((r) => {
        const list = r.data.results || [];
        setJobs(list);
        if (!selectedJob && list.length > 0) setSelectedJob(String(list[0].id));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const url = selectedJob
      ? `/matching/recommended-students/?job_id=${selectedJob}&limit=12`
      : `/matching/recommended-students/?limit=12`;
    api.get(url)
      .then((r) => setData(r.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [selectedJob]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI-Recommended Students"
        subtitle="Candidates ranked strictly by skills, proficiency, TF-IDF portfolio similarity, availability, and location."
        action={
          jobs.length > 0 && (
            <select
              className="sb-input min-w-[240px]"
              value={selectedJob}
              onChange={(e) => {
                setSelectedJob(e.target.value);
                setParams({ job: e.target.value });
              }}
            >
              {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
            </select>
          )
        }
      />

      {loading ? (
        <PageLoader text="Ranking best-fit candidates..." />
      ) : !data?.results?.length ? (
        <EmptyState icon={Sparkles} title="No candidate matches yet" description={data?.message || "Post an open job listing to generate AI recommendations."} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data.results.map((s) => (
            <div key={s.id} className="sb-card p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Link to={`/portfolio/${s.id}`} className="text-lg font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-cyan-400 inline-flex items-center gap-1.5">
                    {s.full_name} <ExternalLink className="w-4 h-4" />
                  </Link>
                  <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{s.headline || "Student Talent"}</p>
                  <p className="text-xs text-slate-500 mt-1 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {s.district || "Kerala"} • {s.availability?.replace("_", " ")}
                  </p>
                </div>
                <MatchScoreBadge score={s.match?.match_score} />
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 bg-blue-50/70 dark:bg-blue-950/30 p-3 rounded-xl">
                {s.match?.explanation}
              </p>

              <MatchBreakdownBar components={s.match?.components} />

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                {s.skills?.slice(0, 6).map((sk) => (
                  <span key={sk.id} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {sk.skill_name}
                    {sk.is_verified && <VerifiedBadge label="✓" />}
                  </span>
                ))}
              </div>
              <Link to={`/portfolio/${s.id}`} className="sb-btn-secondary w-full text-xs py-2">
                View Full Candidate Portfolio
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
