import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PlusCircle, Edit, Trash2, CheckCircle2, Users, Sparkles, Briefcase } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { EmptyState, PageHeader, PageLoader } from "../../components/UI";
import { JOB_STATUS_MAP, formatCurrency, formatDate } from "../../utils/constants";

export default function ManageJobsPage() {
  const toast = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/jobs/?mine=true&page_size=50");
      setJobs(data.results || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markComplete = async (id) => {
    try {
      await api.post(`/jobs/${id}/complete/`);
      toast.success("Job marked as completed! Accepted students notified.");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this job listing?")) return;
    try {
      await api.delete(`/jobs/${id}/`);
      setJobs((prev) => prev.filter((j) => j.id !== id));
      toast.success("Job deleted.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader text="Loading your jobs..." />;

  return (
    <div>
      <PageHeader
        title="Manage Jobs"
        subtitle={`${jobs.length} total job listings posted by your business.`}
        action={
          <Link to="/business/post-job" className="sb-btn-primary">
            <PlusCircle className="w-4 h-4" /> Post a Job
          </Link>
        }
      />

      {jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs posted yet"
          description="Post your first micro-job to start receiving applications and AI candidate recommendations."
          action={<Link to="/business/post-job" className="sb-btn-primary">Post Your First Job</Link>}
        />
      ) : (
        <div className="space-y-4">
          {jobs.map((j) => {
            const st = JOB_STATUS_MAP[j.status] || JOB_STATUS_MAP.open;
            return (
              <div key={j.id} className="sb-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{j.title}</h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${st.cls}`}>{st.label}</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {formatCurrency(j.budget)} • {j.work_mode} • {j.district} • Due {formatDate(j.deadline)} • <strong>{j.applications_count}</strong> applicant(s)
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link to={`/business/applicants?job=${j.id}`} className="sb-btn-secondary py-1.5 px-3 text-xs">
                    <Users className="w-3.5 h-3.5" /> Applicants
                  </Link>
                  <Link to={`/business/recommended?job=${j.id}`} className="sb-btn-secondary py-1.5 px-3 text-xs">
                    <Sparkles className="w-3.5 h-3.5" /> AI Matches
                  </Link>
                  <Link to={`/business/edit-job/${j.id}`} className="sb-btn-secondary py-1.5 px-3 text-xs">
                    <Edit className="w-3.5 h-3.5" /> Edit
                  </Link>
                  {["open", "in_progress"].includes(j.status) && (
                    <button onClick={() => markComplete(j.id)} className="sb-btn-primary py-1.5 px-3 text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                    </button>
                  )}
                  <button onClick={() => remove(j.id)} className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
