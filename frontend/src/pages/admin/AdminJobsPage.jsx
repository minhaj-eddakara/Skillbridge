import React, { useEffect, useState } from "react";
import { Flag, CheckCircle2, Trash2 } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { DemoBadge, PageHeader, PageLoader } from "../../components/UI";
import { JOB_STATUS_MAP, formatCurrency } from "../../utils/constants";

export default function AdminJobsPage() {
  const toast = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/jobs/?page_size=100");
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

  const moderate = async (id, status) => {
    try {
      await api.post(`/jobs/${id}/moderate/`, { status });
      toast.success(`Job status updated to ${status}.`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Permanently delete this job listing?")) return;
    try {
      await api.delete(`/jobs/${id}/`);
      setJobs((prev) => prev.filter((j) => j.id !== id));
      toast.success("Job removed.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader text="Loading all job listings..." />;

  return (
    <div>
      <PageHeader title="Manage & Moderate Jobs" subtitle={`${jobs.length} total job listings on the platform.`} />
      <div className="sb-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <th className="p-4">Job Title</th>
              <th className="p-4">Business</th>
              <th className="p-4">Budget</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((j) => {
              const st = JOB_STATUS_MAP[j.status] || JOB_STATUS_MAP.open;
              return (
                <tr key={j.id} className="border-b border-slate-100 dark:border-slate-800/60 last:border-0">
                  <td className="p-4 font-semibold">
                    {j.title} {j.is_demo && <DemoBadge label="Demo" />}
                  </td>
                  <td className="p-4 text-slate-500">{j.business_name}</td>
                  <td className="p-4">{formatCurrency(j.budget)}</td>
                  <td className="p-4"><span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${st.cls}`}>{st.label}</span></td>
                  <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                    {j.status !== "open" && (
                      <button onClick={() => moderate(j.id, "open")} className="sb-btn-secondary py-1 px-2.5 text-xs"><CheckCircle2 className="w-3.5 h-3.5" /> Approve</button>
                    )}
                    {j.status !== "flagged" && (
                      <button onClick={() => moderate(j.id, "flagged")} className="sb-btn-secondary py-1 px-2.5 text-xs"><Flag className="w-3.5 h-3.5" /> Flag</button>
                    )}
                    <button onClick={() => remove(j.id)} className="sb-btn-danger py-1 px-2.5 text-xs"><Trash2 className="w-3.5 h-3.5" /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
