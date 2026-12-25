import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Calendar, Laptop, Building2, ArrowRight, CheckCircle2 } from "lucide-react";
import { DemoBadge, MatchScoreBadge } from "./UI";
import { formatCurrency, formatDate, timeAgo } from "../utils/constants";

export default function JobCard({ job, match, detailBasePath = "/jobs" }) {
  const modeLabel = job.work_mode === "remote" ? "Remote" : job.work_mode === "hybrid" ? "Hybrid" : "On-Site";

  return (
    <div className="sb-card p-5 flex flex-col h-full hover:border-blue-300 dark:hover:border-blue-700/70 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            {job.category_name && (
              <span className="text-[11px] font-semibold uppercase tracking-wide text-blue-600 dark:text-cyan-400">
                {job.category_name}
              </span>
            )}
            {job.is_demo && <DemoBadge label="Demo" />}
          </div>
          <Link
            to={`${detailBasePath}/${job.id}`}
            className="text-base font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-cyan-400 transition line-clamp-2"
          >
            {job.title}
          </Link>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{job.business_name}</span>
            {job.business_verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" title="Verified Business" />}
          </p>
        </div>
        {match && <MatchScoreBadge score={match.match_score} />}
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 line-clamp-2 flex-1">
        {job.description}
      </p>

      {job.requirements?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-4">
          {job.requirements.slice(0, 4).map((req) => (
            <span
              key={req.id}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                match?.matching_skills?.includes(req.skill_name)
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800"
                  : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {req.skill_name}
            </span>
          ))}
          {job.requirements.length > 4 && (
            <span className="px-2 py-1 text-xs text-slate-500">+{job.requirements.length - 4}</span>
          )}
        </div>
      )}

      {match?.explanation && (
        <p className="text-xs text-blue-700 dark:text-cyan-300 bg-blue-50/70 dark:bg-blue-950/40 rounded-xl px-3 py-2 mt-3 line-clamp-2">
          {match.explanation}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
        <span className="inline-flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5" />
          {job.district || job.location || "Kerala"}
        </span>
        <span className="inline-flex items-center gap-1">
          <Laptop className="w-3.5 h-3.5" />
          {modeLabel}
        </span>
        {job.deadline && (
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            Due {formatDate(job.deadline)}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 mt-4">
        <div>
          <span className="text-lg font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(job.budget, job.currency)}
          </span>
          <span className="text-[11px] text-slate-500 ml-1">
            {job.budget_type === "hourly" ? "/hr" : "fixed"} • {timeAgo(job.created_at)}
          </span>
        </div>
        <Link
          to={`${detailBasePath}/${job.id}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline"
        >
          View Details
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
