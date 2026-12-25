import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  Users,
  CheckCircle2,
  Sparkles,
  PlusCircle,
  ClipboardCheck,
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { MatchScoreBadge, PageLoader, StatCard, VerifiedBadge } from "../../components/UI";
import { APPLICATION_STATUS_MAP, timeAgo } from "../../utils/constants";

export default function BusinessDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentApps, setRecentApps] = useState([]);
  const [recStudents, setRecStudents] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/businesses/dashboard/"),
      api.get("/applications/?page_size=5"),
      api.get("/matching/recommended-students/?limit=4"),
    ])
      .then(([st, ap, rec]) => {
        setStats(st.data);
        setRecentApps(ap.data?.results || []);
        setRecStudents(rec.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader text="Loading business dashboard..." />;

  return (
    <div className="space-y-6">
      <div className="sb-card p-6 bg-[#0A192F] text-white border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">Business Dashboard</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">{user?.company_name || user?.full_name}</h1>
          <p className="text-sm text-slate-300 mt-1">Manage listings, review applicants, and discover AI-matched youth talent.</p>
        </div>
        <Link to="/business/post-job" className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-5 py-3 text-sm transition shrink-0">
          <PlusCircle className="w-4 h-4" /> Post a Micro-Job
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Total Jobs" value={stats?.total_jobs ?? 0} icon={Briefcase} accent="blue" />
        <StatCard label="Active Jobs" value={stats?.active_jobs ?? 0} icon={ClipboardCheck} accent="emerald" />
        <StatCard label="Total Applicants" value={stats?.total_applicants ?? 0} icon={Users} accent="indigo" />
        <StatCard label="Shortlisted" value={stats?.shortlisted_candidates ?? 0} icon={Sparkles} accent="cyan" />
        <StatCard label="Completed" value={stats?.completed_jobs ?? 0} icon={CheckCircle2} accent="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="sb-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
              AI-Recommended Talent
            </h2>
            <Link to="/business/recommended" className="text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline">View all →</Link>
          </div>
          {recStudents?.job && (
            <p className="text-xs text-slate-500 mb-3">Top matches for: <strong>{recStudents.job.title}</strong></p>
          )}
          {recStudents?.results?.length > 0 ? (
            <div className="space-y-3">
              {recStudents.results.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-3 py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                  <div className="min-w-0">
                    <Link to={`/portfolio/${s.id}`} className="text-sm font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-cyan-400 truncate block">
                      {s.full_name}
                    </Link>
                    <p className="text-xs text-slate-500 truncate">{s.headline || s.district}</p>
                    {s.verified_skills_count > 0 && (
                      <div className="mt-1"><VerifiedBadge label={`${s.verified_skills_count} verified`} /></div>
                    )}
                  </div>
                  <MatchScoreBadge score={s.match?.match_score} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">Post an open job to see ranked student matches.</p>
          )}
        </div>

        <div className="sb-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Applications</h2>
            <Link to="/business/applicants" className="text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline">Manage all →</Link>
          </div>
          {recentApps.length === 0 ? (
            <p className="text-sm text-slate-500">No applications received yet.</p>
          ) : (
            <div className="space-y-3">
              {recentApps.map((a) => {
                const st = APPLICATION_STATUS_MAP[a.status] || APPLICATION_STATUS_MAP.pending;
                return (
                  <div key={a.id} className="flex items-center justify-between gap-3 py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{a.student_name}</p>
                      <p className="text-xs text-slate-500 truncate">{a.job_title} • {timeAgo(a.created_at)}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${st.cls}`}>{st.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
