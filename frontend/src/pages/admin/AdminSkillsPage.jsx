import React, { useEffect, useState } from "react";
import { Plus, Check, Trash2 } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { PageHeader, PageLoader } from "../../components/UI";

export default function AdminSkillsPage() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCat, setNewCat] = useState({ name: "", description: "" });
  const [newSkill, setNewSkill] = useState({ name: "", category: "" });

  const load = async () => {
    setLoading(true);
    try {
      const [c, s] = await Promise.all([api.get("/skills/categories/"), api.get("/skills/")]);
      setCategories(c.data || []);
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

  const addCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post("/skills/categories/", newCat);
      setNewCat({ name: "", description: "" });
      toast.success("Category created.");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const addSkill = async (e) => {
    e.preventDefault();
    try {
      await api.post("/skills/", { name: newSkill.name, category: Number(newSkill.category) });
      setNewSkill({ name: "", category: "" });
      toast.success("Skill added.");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const approveSkill = async (id) => {
    try {
      await api.post(`/skills/${id}/approve/`);
      toast.success("Skill approved!");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const deleteSkill = async (id) => {
    try {
      await api.delete(`/skills/${id}/`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader text="Loading skills & categories..." />;

  const pending = skills.filter((s) => !s.is_approved);

  return (
    <div className="space-y-6">
      <PageHeader title="Manage Skills & Categories" subtitle="Approve user-submitted custom skills and maintain the catalog." />

      {pending.length > 0 && (
        <div className="sb-card p-5 border-amber-300 dark:border-amber-700">
          <h2 className="text-sm font-bold text-amber-800 dark:text-amber-300 mb-3">Pending Custom Skill Requests ({pending.length})</h2>
          <div className="space-y-2">
            {pending.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                <div>
                  <p className="font-bold text-sm">{s.name} <span className="text-xs font-normal text-slate-500">({s.category_name})</span></p>
                  <p className="text-xs text-slate-500">{s.description}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => approveSkill(s.id)} className="sb-btn-primary py-1.5 px-3 text-xs"><Check className="w-3.5 h-3.5" /> Approve</button>
                  <button onClick={() => deleteSkill(s.id)} className="sb-btn-danger py-1.5 px-3 text-xs"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={addCategory} className="sb-card p-5 space-y-3">
          <h2 className="text-base font-bold">Add Skill Category</h2>
          <input required className="sb-input" placeholder="Category name" value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} />
          <input className="sb-input" placeholder="Short description" value={newCat.description} onChange={(e) => setNewCat({ ...newCat, description: e.target.value })} />
          <button type="submit" className="sb-btn-primary"><Plus className="w-4 h-4" /> Create Category</button>
        </form>

        <form onSubmit={addSkill} className="sb-card p-5 space-y-3">
          <h2 className="text-base font-bold">Add Approved Skill</h2>
          <input required className="sb-input" placeholder="Skill name" value={newSkill.name} onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })} />
          <select required className="sb-input" value={newSkill.category} onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}>
            <option value="">Select category...</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button type="submit" className="sb-btn-primary"><Plus className="w-4 h-4" /> Add Skill</button>
        </form>
      </div>

      <div className="sb-card p-5">
        <h2 className="text-base font-bold mb-4">All Approved Skills ({skills.length - pending.length})</h2>
        <div className="flex flex-wrap gap-2">
          {skills.filter((s) => s.is_approved).map((s) => (
            <span key={s.id} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
              {s.name} <span className="text-slate-400">({s.category_name})</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
