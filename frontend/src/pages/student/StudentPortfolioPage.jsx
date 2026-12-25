import React, { useEffect, useState } from "react";
import { Plus, Trash2, ExternalLink, FolderKanban, Eye, EyeOff } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { EmptyState, Modal, PageHeader, PageLoader } from "../../components/UI";

export default function StudentPortfolioPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    project_url: "",
    github_url: "",
    technologies: "",
    skills: [],
    is_public: true,
  });

  const load = async () => {
    setLoading(true);
    try {
      const [p, s] = await Promise.all([
        api.get("/portfolios/?mine=true"),
        api.get("/skills/?is_approved=true"),
      ]);
      setItems(p.data?.results || p.data || []);
      setAllSkills(s.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleSkill = (id) => {
    setForm((f) => ({
      ...f,
      skills: f.skills.includes(id) ? f.skills.filter((x) => x !== id) : [...f.skills, id],
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("description", form.description);
      if (form.project_url) fd.append("project_url", form.project_url);
      if (form.github_url) fd.append("github_url", form.github_url);
      fd.append("technologies", JSON.stringify(form.technologies.split(",").map((t) => t.trim()).filter(Boolean)));
      form.skills.forEach((sid) => fd.append("skills", sid));
      fd.append("is_public", form.is_public);
      if (imageFile) fd.append("image", imageFile);

      await api.post("/portfolios/", fd, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("Portfolio project added!");
      setOpen(false);
      setImageFile(null);
      setForm({ title: "", description: "", project_url: "", github_url: "", technologies: "", skills: [], is_public: true });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (item) => {
    try {
      await api.patch(`/portfolios/${item.id}/`, { is_public: !item.is_public });
      setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, is_public: !p.is_public } : p)));
      toast.success(`Project set to ${!item.is_public ? "Public" : "Private"}.`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/portfolios/${id}/`);
      setItems((prev) => prev.filter((p) => p.id !== id));
      toast.success("Portfolio project deleted.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader text="Loading portfolio..." />;

  return (
    <div>
      <PageHeader
        title="My Portfolio"
        subtitle="Portfolio descriptions and technologies directly power 15% of your AI Match Score."
        action={
          <button onClick={() => setOpen(true)} className="sb-btn-primary">
            <Plus className="w-4 h-4" /> Add Project
          </button>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No portfolio projects yet"
          description="Showcase real projects, designs, or scripts to stand out to businesses and improve your AI match scores."
          action={<button onClick={() => setOpen(true)} className="sb-btn-primary">Add First Project</button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((p) => (
            <div key={p.id} className="sb-card overflow-hidden flex flex-col">
              {p.image_url ? (
                <img src={p.image_url} alt={p.title} className="w-full h-44 object-cover" />
              ) : (
                <div className="h-32 bg-gradient-to-br from-[#0A192F] to-blue-800 flex items-center justify-center text-cyan-300 font-extrabold text-lg">
                  {p.title.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-slate-900 dark:text-white">{p.title}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.is_public ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" : "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"}`}>
                    {p.is_public ? "Public" : "Private"}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 line-clamp-3 flex-1">{p.description}</p>
                {p.technologies?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {p.technologies.map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-cyan-300">{t}</span>
                    ))}
                  </div>
                )}
                <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex gap-3 text-xs font-semibold">
                    {p.project_url && <a href={p.project_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-600 dark:text-cyan-400 hover:underline">Live <ExternalLink className="w-3 h-3" /></a>}
                    {p.github_url && <a href={p.github_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-slate-500 hover:underline">Code <ExternalLink className="w-3 h-3" /></a>}
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => toggleVisibility(p)} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Toggle visibility">
                      {p.is_public ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button onClick={() => remove(p.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add Portfolio Project" maxWidth="max-w-2xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Project Title</label>
            <input required className="sb-input mt-1" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Description</label>
            <textarea rows={3} required className="sb-input mt-1" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Live Project URL</label>
              <input type="url" className="sb-input mt-1" value={form.project_url} onChange={(e) => setForm({ ...form, project_url: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">GitHub URL</label>
              <input type="url" className="sb-input mt-1" value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Technologies (comma-separated)</label>
            <input className="sb-input mt-1" placeholder="React.js, Django, Tailwind CSS" value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Related Skills</label>
            <div className="flex flex-wrap gap-1.5 mt-1.5 max-h-32 overflow-y-auto p-2 border border-slate-200 dark:border-slate-700 rounded-xl">
              {allSkills.map((sk) => (
                <button
                  type="button"
                  key={sk.id}
                  onClick={() => toggleSkill(sk.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                    form.skills.includes(sk.id)
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {sk.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Project Image (optional, max 5 MB)</label>
            <input type="file" accept="image/*" className="sb-input mt-1" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={form.is_public} onChange={(e) => setForm({ ...form, is_public: e.target.checked })} />
            Visible on my public portfolio
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="sb-btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="sb-btn-primary">{saving ? "Saving..." : "Save Project"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
