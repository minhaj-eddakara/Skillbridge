import React, { useEffect, useState } from "react";
import { Save, Upload } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { PageHeader, PageLoader } from "../../components/UI";
import { KERALA_DISTRICTS } from "../../utils/constants";

export default function BusinessProfilePage() {
  const { refreshUser } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoFile, setLogoFile] = useState(null);

  useEffect(() => {
    api.get("/businesses/profile/")
      .then((r) => setProfile(r.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      ["full_name", "company_name", "industry", "description", "location", "district", "state", "contact_email", "contact_phone", "website_url", "team_size"].forEach((f) => {
        if (profile[f] !== null && profile[f] !== undefined) fd.append(f, profile[f]);
      });
      if (logoFile) fd.append("logo", logoFile);
      const { data } = await api.put("/businesses/profile/", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setProfile(data);
      setLogoFile(null);
      await refreshUser();
      toast.success("Business profile updated!");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile) return <PageLoader text="Loading business profile..." />;
  const set = (k, v) => setProfile((p) => ({ ...p, [k]: v }));

  return (
    <div className="max-w-3xl">
      <PageHeader title="Business Profile" subtitle="Keep your company details accurate to attract top local talent." />
      <form onSubmit={handleSave} className="space-y-6">
        <div className="sb-card p-6 flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-[#0A192F] text-cyan-400 flex items-center justify-center font-extrabold text-xl overflow-hidden shrink-0">
            {logoFile ? (
              <img src={URL.createObjectURL(logoFile)} alt="Preview" className="w-full h-full object-cover" />
            ) : profile.logo_url ? (
              <img src={profile.logo_url} alt={profile.company_name} className="w-full h-full object-cover" />
            ) : (
              profile.company_name?.[0]?.toUpperCase() || "B"
            )}
          </div>
          <div>
            <p className="font-bold text-slate-900 dark:text-white">Business Logo</p>
            <label className="sb-btn-secondary py-1.5 px-3 text-xs mt-2 cursor-pointer inline-flex">
              <Upload className="w-3.5 h-3.5" /> Upload Logo
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} />
            </label>
          </div>
        </div>

        <div className="sb-card p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Company / Business Name</label>
              <input required className="sb-input mt-1" value={profile.company_name || ""} onChange={(e) => set("company_name", e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Industry</label>
              <input className="sb-input mt-1" value={profile.industry || ""} onChange={(e) => set("industry", e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Team Size</label>
              <select className="sb-input mt-1" value={profile.team_size || "1-10"} onChange={(e) => set("team_size", e.target.value)}>
                {["1-10", "11-50", "51-200", "200+"].map((t) => <option key={t} value={t}>{t} employees</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Description</label>
              <textarea rows={3} className="sb-input mt-1" value={profile.description || ""} onChange={(e) => set("description", e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">District</label>
              <select className="sb-input mt-1" value={profile.district || ""} onChange={(e) => set("district", e.target.value)}>
                <option value="">Select District</option>
                {KERALA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">City / Address</label>
              <input className="sb-input mt-1" value={profile.location || ""} onChange={(e) => set("location", e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Contact Email</label>
              <input type="email" className="sb-input mt-1" value={profile.contact_email || ""} onChange={(e) => set("contact_email", e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Contact Phone</label>
              <input className="sb-input mt-1" value={profile.contact_phone || ""} onChange={(e) => set("contact_phone", e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Website URL</label>
              <input type="url" className="sb-input mt-1" value={profile.website_url || ""} onChange={(e) => set("website_url", e.target.value)} />
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="sb-btn-primary px-6 py-3">
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save Business Profile"}
        </button>
      </form>
    </div>
  );
}
