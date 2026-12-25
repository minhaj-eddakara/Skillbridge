import React, { useEffect, useState } from "react";
import { Save, Upload, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { PageHeader, PageLoader } from "../../components/UI";
import { AVAILABILITY_OPTIONS, KERALA_DISTRICTS } from "../../utils/constants";

export default function StudentProfilePage() {
  const { refreshUser } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);

  useEffect(() => {
    api.get("/students/profile/")
      .then((r) => setProfile(r.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      const fields = [
        "full_name", "phone", "headline", "bio", "education", "institution",
        "graduation_year", "experience_summary", "location", "district", "state",
        "availability", "work_preference", "expected_hourly_rate",
        "github_url", "linkedin_url", "website_url", "is_portfolio_public",
      ];
      fields.forEach((f) => {
        if (profile[f] !== null && profile[f] !== undefined) fd.append(f, profile[f]);
      });
      if (avatarFile) fd.append("avatar", avatarFile);

      const { data } = await api.put("/students/profile/", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setProfile(data);
      setAvatarFile(null);
      await refreshUser();
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile) return <PageLoader text="Loading profile..." />;

  const set = (k, v) => setProfile((p) => ({ ...p, [k]: v }));

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="My Profile"
        subtitle={`Profile completion: ${profile.profile_completion}%`}
        action={
          <Link to={`/portfolio/${profile.id}`} className="sb-btn-secondary">
            <ExternalLink className="w-4 h-4" />
            View Public Portfolio
          </Link>
        }
      />

      <form onSubmit={handleSave} className="space-y-6">
        <div className="sb-card p-6 flex flex-col sm:flex-row items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-[#0A192F] text-cyan-400 flex items-center justify-center text-2xl font-extrabold overflow-hidden shrink-0">
            {avatarFile ? (
              <img src={URL.createObjectURL(avatarFile)} alt="Preview" className="w-full h-full object-cover" />
            ) : profile.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
            ) : (
              profile.full_name?.[0]?.toUpperCase() || "S"
            )}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <p className="font-bold text-slate-900 dark:text-white">Profile Picture</p>
            <p className="text-xs text-slate-500 mt-0.5">JPG, PNG, or WEBP up to 5 MB.</p>
            <label className="sb-btn-secondary py-1.5 px-3 text-xs mt-3 cursor-pointer inline-flex">
              <Upload className="w-3.5 h-3.5" />
              Choose Image
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setAvatarFile(e.target.files?.[0] || null)} />
            </label>
          </div>
        </div>

        <div className="sb-card p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Personal Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Full Name</label>
              <input className="sb-input mt-1" value={profile.full_name || ""} onChange={(e) => set("full_name", e.target.value)} required />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Phone</label>
              <input className="sb-input mt-1" value={profile.phone || ""} onChange={(e) => set("phone", e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Headline</label>
              <input className="sb-input mt-1" placeholder="e.g. Full-stack React & Django Developer" value={profile.headline || ""} onChange={(e) => set("headline", e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Bio</label>
              <textarea rows={3} className="sb-input mt-1" value={profile.bio || ""} onChange={(e) => set("bio", e.target.value)} />
            </div>
          </div>
        </div>

        <div className="sb-card p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Education & Experience</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Course / Degree</label>
              <input className="sb-input mt-1" value={profile.education || ""} onChange={(e) => set("education", e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Institution</label>
              <input className="sb-input mt-1" value={profile.institution || ""} onChange={(e) => set("institution", e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Graduation Year</label>
              <input type="number" className="sb-input mt-1" value={profile.graduation_year || ""} onChange={(e) => set("graduation_year", e.target.value)} />
            </div>
            <div className="sm:col-span-3">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Experience Summary</label>
              <textarea rows={2} className="sb-input mt-1" value={profile.experience_summary || ""} onChange={(e) => set("experience_summary", e.target.value)} />
            </div>
          </div>
        </div>

        <div className="sb-card p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Location, Availability & Rate</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">District</label>
              <select className="sb-input mt-1" value={profile.district || ""} onChange={(e) => set("district", e.target.value)}>
                <option value="">Select District</option>
                {KERALA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">City / Town</label>
              <input className="sb-input mt-1" value={profile.location || ""} onChange={(e) => set("location", e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Availability</label>
              <select className="sb-input mt-1" value={profile.availability || "flexible"} onChange={(e) => set("availability", e.target.value)}>
                {AVAILABILITY_OPTIONS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Hourly Rate (₹)</label>
              <input type="number" className="sb-input mt-1" value={profile.expected_hourly_rate || ""} onChange={(e) => set("expected_hourly_rate", e.target.value)} />
            </div>
          </div>
        </div>

        <div className="sb-card p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Links & Privacy</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">GitHub URL</label>
              <input type="url" className="sb-input mt-1" placeholder="https://github.com/..." value={profile.github_url || ""} onChange={(e) => set("github_url", e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">LinkedIn URL</label>
              <input type="url" className="sb-input mt-1" placeholder="https://linkedin.com/in/..." value={profile.linkedin_url || ""} onChange={(e) => set("linkedin_url", e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Personal Website</label>
              <input type="url" className="sb-input mt-1" placeholder="https://..." value={profile.website_url || ""} onChange={(e) => set("website_url", e.target.value)} />
            </div>
          </div>
          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input type="checkbox" className="rounded" checked={Boolean(profile.is_portfolio_public)} onChange={(e) => set("is_portfolio_public", e.target.checked)} />
            Make my portfolio page publicly visible to businesses
          </label>
        </div>

        <button type="submit" disabled={saving} className="sb-btn-primary px-6 py-3">
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}
