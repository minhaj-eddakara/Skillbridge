import React, { useEffect, useState } from "react";
import { Award, CheckCircle2, XCircle, ExternalLink } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { EmptyState, PageHeader, PageLoader, VerifiedBadge } from "../../components/UI";
import { formatDate } from "../../utils/constants";

export default function AdminCertificatesPage() {
  const toast = useToast();
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/students/certificates/");
      setCerts(data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const verify = async (id) => {
    try {
      await api.post(`/students/certificates/${id}/verify/`);
      toast.success("Certificate verified and linked skill badge granted!");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const reject = async (id) => {
    const reason = window.prompt("Reason for rejection:", "Unable to confirm authenticity.");
    if (reason === null) return;
    try {
      await api.post(`/students/certificates/${id}/reject/`, { reason });
      toast.info("Certificate rejected.");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader text="Loading certificates queue..." />;

  return (
    <div>
      <PageHeader title="Verify Certificates" subtitle="Review uploaded student certificates before granting verified badges." />
      {certs.length === 0 ? (
        <EmptyState icon={Award} title="No certificates uploaded" description="Uploaded certificates awaiting review will appear here." />
      ) : (
        <div className="space-y-4">
          {certs.map((c) => (
            <div key={c.id} className="sb-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-slate-900 dark:text-white">{c.title}</h3>
                  {c.verification_status === "approved" ? (
                    <VerifiedBadge label="Verified" />
                  ) : c.verification_status === "rejected" ? (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">Rejected</span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">Pending</span>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  {c.student_name} ({c.student_email}) • Issuer: {c.issuer} • {formatDate(c.issue_date)}
                </p>
                {c.skill_name && <p className="text-xs font-semibold text-blue-600 dark:text-cyan-400">Skill: {c.skill_name}</p>}
                <div className="flex gap-3 text-xs font-semibold pt-1">
                  {c.file_url && <a href={c.file_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1">View File <ExternalLink className="w-3 h-3" /></a>}
                  {c.credential_url && <a href={c.credential_url} target="_blank" rel="noreferrer" className="text-slate-500 hover:underline inline-flex items-center gap-1">Credential Link <ExternalLink className="w-3 h-3" /></a>}
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                {c.verification_status !== "approved" && (
                  <button onClick={() => verify(c.id)} className="sb-btn-primary py-1.5 px-3 text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                  </button>
                )}
                {c.verification_status !== "rejected" && (
                  <button onClick={() => reject(c.id)} className="sb-btn-danger py-1.5 px-3 text-xs">
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
