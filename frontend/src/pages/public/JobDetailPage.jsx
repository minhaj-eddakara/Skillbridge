import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Flag,
  Laptop,
  MapPin,
  Sparkles,
  Send,
} from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  DemoBadge,
  MatchBreakdownBar,
  MatchScoreBadge,
  Modal,
  PageLoader,
} from "../../components/UI";
import { formatCurrency, formatDate } from "../../utils/constants";

export default function JobDetailPage({ backPath = "/jobs" }) {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);

  const [applyOpen, setApplyOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [appForm, setAppForm] = useState({ cover_letter: "", proposed_budget: "", estimated_days: "7" });
  const [reportForm, setReportForm] = useState({ reason: "", details: "" });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/jobs/${id}/`);
      setJob(data);
      setAppForm((f) => ({ ...f, proposed_budget: f.proposed_budget || String(Math.round(Number(data.budget || 0))) }));
      if (user?.role === "student") {
        try {
          const m = await api.get(`/matching/score/${id}/`);
          setMatch(m.data);
        } catch {
          setMatch(null);
        }
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Job listing not found."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id, user?.id]);

  const handleApply = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/applications/", {
        job: job.id,
        cover_letter: appForm.cover_letter,
        proposed_budget: appForm.proposed_budget || null,
        estimated_days: appForm.estimated_days ? Number(appForm.estimated_days) : null,
      });
      toast.success("Application submitted successfully!");
      setApplyOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/reports/", {
        target_type: "job",
        target_id: job.id,
        reason: reportForm.reason,
        details: reportForm.details,
      });
      toast.success("Report submitted for administrator review.");
      setReportOpen(false);
      setReportForm({ reason: "", details: "" });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader text="Loading job details..." />;
  if (!job) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-4 text-center">
        <p className="text-lg font-bold">Job not found</p>
        <Link to={backPath} className="sb-btn-primary mt-4">Back to Jobs</Link>
      </div>
    );
  }

  return (
    <div className={backPath === "/jobs" ? "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10" : ""}>
      <Link to={backPath} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-blue-600 dark:hover:text-cyan-400 mb-5">
        <ArrowLeft className="w-4 h-4" />
        Back to listings
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="sb-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {job.category_name && (
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-cyan-300">
                  {job.category_name}
                </span>
              )}
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold uppercase bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                {job.status.replace("_", " ")}
              </span>
              {job.is_demo && <DemoBadge label="Demo Listing" />}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {job.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600 dark:text-slate-300 mt-4">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Building2 className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                {job.business_name}
                {job.business_verified && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-slate-400" />
                {job.district || job.location || "Kerala"}
              </span>
              <span className="inline-flex items-center gap-1.5 capitalize">
                <Laptop className="w-4 h-4 text-slate-400" />
                {job.work_mode}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-400" />
                {job.duration_estimate || "Flexible"}
              </span>
              {job.deadline && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  Deadline: {formatDate(job.deadline)}
                </span>
              )}
            </div>

            <div className="mt-8 space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white mb-2">Project Description</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {job.description}
                </p>
              </div>

              {job.deliverables && (
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white mb-2">Expected Deliverables</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {job.deliverables}
                  </p>
                </div>
              )}

              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">Required Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.requirements?.length > 0 ? (
                    job.requirements.map((r) => {
                      const matched = match?.matching_skills?.includes(r.skill_name);
                      return (
                        <div
                          key={r.id}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                            matched
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800"
                              : "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700"
                          }`}
                        >
                          {r.skill_name} • {r.proficiency_label}
                          {r.is_mandatory && <span className="ml-1 text-rose-500">*</span>}
                        </div>
                      );
                    })
                  ) : (
                    <span className="text-sm text-slate-500">No specific skill tags listed.</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          <div className="sb-card p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Budget</p>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              {formatCurrency(job.budget, job.currency)}
            </p>
            <p className="text-xs text-slate-500 mt-1 capitalize">
              {job.budget_type} project • {job.applications_count} applicant(s)
            </p>

            <div className="mt-6 space-y-2.5">
              {!user ? (
                <button onClick={() => navigate("/login")} className="sb-btn-primary w-full">
                  Sign in as Student to Apply
                </button>
              ) : user.role === "student" ? (
                job.has_applied ? (
                  <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 p-3 text-center text-sm font-bold text-emerald-700 dark:text-emerald-300">
                    Applied ({job.user_application_status?.replace("_", " ")})
                  </div>
                ) : job.status === "open" ? (
                  <button onClick={() => setApplyOpen(true)} className="sb-btn-primary w-full">
                    <Send className="w-4 h-4" />
                    Apply for this Job
                  </button>
                ) : (
                  <p className="text-sm text-center text-slate-500">Applications closed for this listing.</p>
                )
              ) : (
                <p className="text-xs text-center text-slate-500">
                  Signed in as {user.role}. Only students can submit applications.
                </p>
              )}

              {user && (
                <button onClick={() => setReportOpen(true)} className="sb-btn-secondary w-full text-xs py-2">
                  <Flag className="w-3.5 h-3.5" />
                  Report this listing
                </button>
              )}
            </div>
          </div>

          {match && (
            <div className="sb-card p-6 border-blue-200 dark:border-blue-800/70">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900 dark:text-white">
                  <Sparkles className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                  AI Match Analysis
                </div>
                <MatchScoreBadge score={match.match_score} />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                {match.explanation}
              </p>
              <MatchBreakdownBar components={match.components} />
              {match.missing_skills?.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 mb-1.5">Missing Skills to Boost Score:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {match.missing_skills.map((ms) => (
                      <span key={ms} className="px-2 py-0.5 rounded-md text-[11px] bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                        {ms}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Apply Modal */}
      <Modal open={applyOpen} onClose={() => setApplyOpen(false)} title={`Apply to: ${job.title}`}>
        <form onSubmit={handleApply} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Cover Letter / Pitch</label>
            <textarea
              rows={4}
              required
              className="sb-input mt-1"
              placeholder="Explain why you're a great fit, mention relevant projects or verified skills..."
              value={appForm.cover_letter}
              onChange={(e) => setAppForm({ ...appForm, cover_letter: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Proposed Budget (₹)</label>
              <input
                type="number"
                className="sb-input mt-1"
                value={appForm.proposed_budget}
                onChange={(e) => setAppForm({ ...appForm, proposed_budget: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Estimated Days</label>
              <input
                type="number"
                min={1}
                className="sb-input mt-1"
                value={appForm.estimated_days}
                onChange={(e) => setAppForm({ ...appForm, estimated_days: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setApplyOpen(false)} className="sb-btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="sb-btn-primary">
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Report Modal */}
      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report Job Listing">
        <form onSubmit={handleReport} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Reason</label>
            <input
              required
              className="sb-input mt-1"
              placeholder="e.g. Misleading budget, spam, or suspicious request"
              value={reportForm.reason}
              onChange={(e) => setReportForm({ ...reportForm, reason: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Details</label>
            <textarea
              rows={3}
              className="sb-input mt-1"
              value={reportForm.details}
              onChange={(e) => setReportForm({ ...reportForm, details: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setReportOpen(false)} className="sb-btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="sb-btn-danger">Submit Report</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
