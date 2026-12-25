import React, { useEffect, useState } from "react";
import { Plus, Trash2, BadgeCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { EmptyState, Modal, PageHeader, PageLoader, VerifiedBadge } from "../../components/UI";
import { PROFICIENCY_LEVELS } from "../../utils/constants";

export default function StudentSkillsPage() {
  const toast = useToast();
  const [mySkills, setMySkills] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({ skill: "", proficiency: 2, years_experience: "0.5" });
  const [customOpen, setCustomOpen] = useState(false);
  const [customSkill, setCustomSkill] = useState({ name: "", category: "", description: "" });

  const load = async () => {
    setLoading(true);
    try {
      const [m, a, c] = await Promise.all([
        api.get("/students/skills/"),
        api.get("/skills/"),
        api.get("/skills/categories/"),
      ]);
      setMySkills(m.data || []);
      setAllSkills(a.data || []);
      setCategories(c.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addSkill = async (e) => {
    e.preventDefault();
    if (!form.skill) return;
    try {
      await api.post("/students/skills/", {
        skill: Number(form.skill),
        proficiency: Number(form.proficiency),
        years_experience: form.years_experience,
      });
      toast.success("Skill saved!");
      setForm({ skill: "", proficiency: 2, years_experience: "0.5" });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const removeSkill = async (id) => {
    try {
      await api.delete(`/students/skills/${id}/`);
      setMySkills((prev) => prev.filter((s) => s.id !== id));
      toast.success("Skill removed.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const suggestSkill = async (e) => {
    e.preventDefault();
    try {
      await api.post("/skills/", {
        name: customSkill.name,
        category: Number(customSkill.category),
        description: customSkill.description,
      });
      toast.success("Custom skill submitted for admin approval!");
      setCustomOpen(false);
      setCustomSkill({ name: "", category: "", description: "" });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader text="Loading your skills..." />;

  const approvedSkills = allSkills.filter((s) => s.is_approved);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Skills"
        subtitle="Clearly distinguishes self-declared skills from assessment or certificate-verified badges."
        action={
          <div className="flex gap-2">
            <button onClick={() => setCustomOpen(true)} className="sb-btn-secondary">
              <Sparkles className="w-4 h-4" /> Suggest Custom Skill
            </button>
            <Link to="/student/assessments" className="sb-btn-primary">
              <BadgeCheck className="w-4 h-4" /> Verify Skills
            </Link>
          </div>
        }
      />

      <form onSubmit={addSkill} className="sb-card p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Select Skill</label>
          <select required className="sb-input mt-1" value={form.skill} onChange={(e) => setForm({ ...form, skill: e.target.value })}>
            <option value="">Choose a skill...</option>
            {approvedSkills.map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({s.category_name})</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Proficiency Level</label>
          <select className="sb-input mt-1" value={form.proficiency} onChange={(e) => setForm({ ...form, proficiency: e.target.value })}>
            {PROFICIENCY_LEVELS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Years Exp.</label>
          <input type="number" step="0.5" min="0" className="sb-input mt-1" value={form.years_experience} onChange={(e) => setForm({ ...form, years_experience: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <button type="submit" className="sb-btn-primary w-full"><Plus className="w-4 h-4" /> Add Skill</button>
        </div>
      </form>

      {mySkills.length === 0 ? (
        <EmptyState icon={BadgeCheck} title="No skills added yet" description="Add your technical or creative skills above to unlock AI-matched micro-jobs." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {mySkills.map((s) => (
            <div key={s.id} className="sb-card p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-blue-600 dark:text-cyan-400">{s.category_name}</p>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{s.skill_name}</h3>
                </div>
                <button onClick={() => removeSkill(s.id)} className="text-slate-400 hover:text-rose-600 p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  {s.proficiency_label} • {s.years_experience} yrs
                </span>
                {s.is_verified ? (
                  <VerifiedBadge label={`Verified (${s.verified_source})`} source={s.verified_source} />
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                    Self-declared
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={customOpen} onClose={() => setCustomOpen(false)} title="Suggest a Custom Skill">
        <form onSubmit={suggestSkill} className="space-y-4">
          <p className="text-xs text-slate-500">Custom skills are reviewed and approved by an administrator before becoming available platform-wide.</p>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Skill Name</label>
            <input required className="sb-input mt-1" value={customSkill.name} onChange={(e) => setCustomSkill({ ...customSkill, name: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Category</label>
            <select required className="sb-input mt-1" value={customSkill.category} onChange={(e) => setCustomSkill({ ...customSkill, category: e.target.value })}>
              <option value="">Choose category...</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Description</label>
            <textarea rows={2} className="sb-input mt-1" value={customSkill.description} onChange={(e) => setCustomSkill({ ...customSkill, description: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCustomOpen(false)} className="sb-btn-secondary">Cancel</button>
            <button type="submit" className="sb-btn-primary">Submit for Approval</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
