import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  CheckCircle2,
  Award,
  Sparkles,
  Bell,
  ArrowRight,
  BadgeCheck,
  Briefcase,
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { PageLoader, StatCard, VerifiedBadge } from "../../components/UI";
import JobCard from "../../components/JobCard";
import { APPLICATION_STATUS_MAP, timeAgo } from "../../utils/constants";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recJobs, setRecJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [notifs, setNotifs] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/students/dashboard/"),
      api.get("/matching/recommended-jobs/?limit=3"),
      api.get("/applications/?page_size=5"),
      api.get("/notifications/"),
      api.get("/students/skills/"),
    ])
      .then(([st, rec, ap, nf, sk]) => {
        setStats(st.data);
        setRecJobs(rec.data?.results || []);
        setApps(ap.data?.results || []);
        setNotifs((Array.isArray(nf.data) ? nf.data : nf.data?.results || []).slice(0, 4));
        setSkills(sk.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader text="Loading your student dashboard..." />;

  const completion = stats?.profile_completion ?? 0;

  return (
    <div className="space-y-6">
      {/* Welcome & Profile Completion */}
      <div className="sb-card p-6 bg-[#0A192F] text-white border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">Student Dashboard</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">Welcome, {user?.full_name}!</h1>
          <p className="text-sm text-slate-300 mt-1">
            Your AI recommendations update automatically as you add verified skills and portfolio projects.
          </p>
        </div>
        <div className="w-full lg:w-72 bg-white/10 rounded-2xl p-4">
          <div className="flex justify-between text-xs font-semibold mb-2">
            <span>Profile Completion</span>
            <span className="text-cyan-300">{completion}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
            <div className="h-full rounded-full bg-cyan-400 transition-all duration-500" style={{ width: `${completion}%` }} />
          </div>
          <Link to="/student/profile" className="text-xs font-semibold text-cyan-300 hover:underline inline-flex items-center gap-1 mt-2.5">
            Update Profile <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Applications" value={stats?.total_applications ?? 0} icon={FileText} accent="blue" />
        <StatCard label="Accepted Applications" value={stats?.accepted_applications ?? 0} icon={CheckCircle2} accent="emerald" />
        <StatCard label="Completed Jobs" value={stats?.completed_jobs ?? 0} icon={Briefcase} accent="indigo" />
        <StatCard
          label="Verified Skills"
          value={`${stats?.verified_skills ?? 0}/${stats?.total_skills ?? 0}`}
          icon={BadgeCheck}
          accent="cyan"
          sublabel={`${stats?.average_rating || 0}★ avg rating`}
        />
      </div>

      {/* Verified Skill Badges */}
      <div className="sb-card p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-500" />
            Skill Verification Badges
          </h2>
          <Link to="/student/assessments" className="text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline">
            Take Assessment →
          </Link>
        </div>
        {skills.length === 0 ? (
          <p className="text-sm text-slate-500">No skills added yet. Visit <Link to="/student/skills" className="text-blue-600 underline">My Skills</Link> to get started.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <div key={s.id} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                <span>{s.skill_name}</span>
                {s.is_verified ? <VerifiedBadge source={s.verified_source} /> : <span className="text-[10px] text-slate-400">Self-declared</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI Recommended Jobs */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600 dark:text-cyan-400" />
            Top AI-Recommended Jobs
          </h2>
          <Link to="/student/recommended" className="text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline">
            See all matches →
          </Link>
        </div>
        {recJobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recJobs.map((job) => (
              <JobCard key={job.id} job={job} match={job.match} detailBasePath="/student/jobs" />
            ))}
          </div>
        ) : (
          <div className="sb-card p-6 text-sm text-slate-500">Add skills to your profile to unlock personalized AI job matches.</div>
        )}
      </div>

      {/* Recent Applications & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="sb-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Applications</h2>
            <Link to="/student/applications" className="text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline">View all</Link>
          </div>
          {apps.length === 0 ? (
            <p className="text-sm text-slate-500">You haven't applied to any micro-jobs yet.</p>
          ) : (
            <div className="space-y-3">
              {apps.map((a) => {
                const st = APPLICATION_STATUS_MAP[a.status] || APPLICATION_STATUS_MAP.pending;
                return (
                  <div key={a.id} className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{a.job_title}</p>
                      <p className="text-xs text-slate-500">{a.business_name} • {timeAgo(a.created_at)}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${st.cls}`}>{st.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="sb-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
              Recent Notifications
            </h2>
            <Link to="/student/notifications" className="text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline">View all</Link>
          </div>
          {notifs.length === 0 ? (
            <p className="text-sm text-slate-500">No notifications yet.</p>
          ) : (
            <div className="space-y-3">
              {notifs.map((n) => (
                <div key={n.id} className="py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{n.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
