import React, { useEffect, useState } from "react";
import { Award, Plus, Trash2, ExternalLink } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { EmptyState, Modal, PageHeader, PageLoader, VerifiedBadge } from "../../components/UI";
import { formatDate } from "../../utils/constants";

export default function CertificatesPage() {
  const toast = useToast();
  const [certs, setCerts] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({ title: "", issuer: "", skill: "", issue_date: "", credential_url: "" });

  const load = async () => {
    setLoading(true);
    try {
      const [c, s] = await Promise.all([
        api.get("/students/certificates/"),
        api.get("/skills/?is_approved=true"),
      ]);
      setCerts(c.data || []);
      setSkills(s.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const upload = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v) fd.append(k, v);
      });
      if (file) fd.append("file", file);
      await api.post("/students/certificates/", fd, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("Certificate uploaded and queued for admin verification.");
      setOpen(false);
      setFile(null);
      setForm({ title: "", issuer: "", skill: "", issue_date: "", credential_url: "" });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/students/certificates/${id}/`);
      setCerts((prev) => prev.filter((c) => c.id !== id));
      toast.success("Certificate deleted.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader text="Loading certificates..." />;

  return (
    <div>
      <PageHeader
        title="Certificates & Credentials"
        subtitle="Upload certificates for admin review to automatically earn verified skill badges."
        action={
          <button onClick={() => setOpen(true)} className="sb-btn-primary">
            <Plus className="w-4 h-4" /> Upload Certificate
          </button>
        }
      />

      {certs.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certificates uploaded yet"
          description="Upload course or training certificates (PDF/image) to strengthen your verified profile."
          action={<button onClick={() => setOpen(true)} className="sb-btn-primary">Upload First Certificate</button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {certs.map((c) => (
            <div key={c.id} className="sb-card p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{c.title}</h3>
                  <p className="text-xs text-slate-500">{c.issuer} • {formatDate(c.issue_date)}</p>
                </div>
                {c.verification_status === "approved" ? (
                  <VerifiedBadge label="Verified" source="certificate" />
                ) : c.verification_status === "rejected" ? (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">Rejected</span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">Pending Review</span>
                )}
              </div>
              {c.skill_name && <p className="text-xs font-semibold text-blue-600 dark:text-cyan-400">Linked Skill: {c.skill_name}</p>}
              {c.rejection_reason && <p className="text-xs text-rose-600 dark:text-rose-400">Reason: {c.rejection_reason}</p>}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold">
                <div className="flex gap-3">
                  {c.file_url && <a href={c.file_url} target="_blank" rel="noreferrer" className="text-blue-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1">File <ExternalLink className="w-3 h-3" /></a>}
                  {c.credential_url && <a href={c.credential_url} target="_blank" rel="noreferrer" className="text-slate-500 hover:underline inline-flex items-center gap-1">Credential <ExternalLink className="w-3 h-3" /></a>}
                </div>
                <button onClick={() => remove(c.id)} className="text-slate-400 hover:text-rose-600 p-1"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Upload Certificate">
        <form onSubmit={upload} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Certificate Title</label>
            <input required className="sb-input mt-1" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Issuing Organization</label>
              <input required className="sb-input mt-1" value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Issue Date</label>
              <input type="date" className="sb-input mt-1" value={form.issue_date} onChange={(e) => setForm({ ...form, issue_date: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Linked Skill (optional)</label>
            <select className="sb-input mt-1" value={form.skill} onChange={(e) => setForm({ ...form, skill: e.target.value })}>
              <option value="">None</option>
              {skills.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Credential Verification URL</label>
            <input type="url" className="sb-input mt-1" value={form.credential_url} onChange={(e) => setForm({ ...form, credential_url: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Certificate File (PDF / JPG / PNG, max 5 MB)</label>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" className="sb-input mt-1" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="sb-btn-secondary">Cancel</button>
            <button type="submit" className="sb-btn-primary">Upload</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
