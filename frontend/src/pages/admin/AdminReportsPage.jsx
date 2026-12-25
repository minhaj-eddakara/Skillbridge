import React, { useEffect, useState } from "react";
import { ShieldAlert, CheckCircle2, XCircle } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { EmptyState, PageHeader, PageLoader } from "../../components/UI";
import { formatDate } from "../../utils/constants";

export default function AdminReportsPage() {
  const toast = useToast();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/reports/?page_size=50");
      setReports(data.results || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const update = async (id, status) => {
    try {
      await api.patch(`/reports/${id}/`, { status });
      toast.success(`Report marked as ${status}.`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader text="Loading reports..." />;

  return (
    <div>
      <PageHeader title="Manage Reports" subtitle="Resolve flagged jobs, reviews, users, and moderation escalations." />
      {reports.length === 0 ? (
        <EmptyState icon={ShieldAlert} title="No reports filed" description="Platform moderation queue is completely clear." />
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <div key={r.id} className="sb-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">{r.target_type} #{r.target_id}</span>
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${r.status === "open" ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>{r.status}</span>
                </div>
                <p className="font-bold text-slate-900 dark:text-white">{r.reason}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{r.details}</p>
                <p className="text-xs text-slate-400">Reported by {r.reporter_name} • {formatDate(r.created_at)}</p>
              </div>
              {["open", "reviewing"].includes(r.status) && (
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => update(r.id, "resolved")} className="sb-btn-primary py-1.5 px-3 text-xs"><CheckCircle2 className="w-3.5 h-3.5" /> Resolve</button>
                  <button onClick={() => update(r.id, "dismissed")} className="sb-btn-secondary py-1.5 px-3 text-xs"><XCircle className="w-3.5 h-3.5" /> Dismiss</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
