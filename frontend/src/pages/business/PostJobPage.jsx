import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Plus, Trash2, Send } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { PageHeader, PageLoader } from "../../components/UI";
import { KERALA_DISTRICTS, PROFICIENCY_LEVELS } from "../../utils/constants";

export default function PostJobPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    category: "",
    description: "",
    deliverables: "",
    budget: "",
    budget_type: "fixed",
    work_mode: "remote",
    district: "Ernakulam",
    location: "",
    duration_estimate: "1-2 weeks",
    deadline: "",
    status: "open",
  });
  const [reqs, setReqs] = useState([]);

  useEffect(() => {
    const init = async () => {
      try {
        const [c, s] = await Promise.all([
          api.get("/skills/categories/"),
          api.get("/skills/?is_approved=true"),
        ]);
        setCategories(c.data || []);
        setSkills(s.data || []);
        if (isEdit) {
          const { data } = await api.get(`/jobs/${id}/`);
          setForm({
            title: data.title,
            category: data.category || "",
            description: data.description,
            deliverables: data.deliverables || "",
            budget: data.budget,
            budget_type: data.budget_type,
            work_mode: data.work_mode,
            district: data.district || "",
            location: data.location || "",
            duration_estimate: data.duration_estimate || "",
            deadline: data.deadline || "",
            status: data.status,
          });
          setReqs(
            (data.requirements || []).map((r) => ({
              skill: r.skill,
              required_proficiency: r.required_proficiency,
              is_mandatory: r.is_mandatory,
            }))
          );
        }
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id]);

  const addReq = () => {
    if (!skills.length) return;
    setReqs((prev) => [...prev, { skill: skills[0].id, required_proficiency: 2, is_mandatory: true }]);
  };

  const updateReq = (idx, key, val) => {
    setReqs((prev) => prev.map((r, i) => (i === idx ? { ...r, [key]: val } : r)));
  };

  const removeReq = (idx) => setReqs((prev) => prev.filter((_, i) => i !== idx));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        category: form.category ? Number(form.category) : null,
        deadline: form.deadline || null,
        requirement_inputs: reqs.map((r) => ({
          skill: Number(r.skill),
          required_proficiency: Number(r.required_proficiency),
          is_mandatory: Boolean(r.is_mandatory),
        })),
      };
      if (isEdit) {
        await api.put(`/jobs/${id}/`, payload);
        toast.success("Job listing updated!");
      } else {
        await api.post("/jobs/", payload);
        toast.success("Micro-job published! AI matching is now active.");
      }
      navigate("/business/jobs");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader text="Loading job form..." />;

  return (
    <div className="max-w-3xl">
      <PageHeader
        title={isEdit ? "Edit Micro-Job" : "Post a New Micro-Job"}
        subtitle="Specify clear deliverables and required skills so our AI matching engine ranks the best students."
      />

      <form onSubmit={submit} className="space-y-6">
        <div className="sb-card p-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Job Title</label>
            <input required className="sb-input mt-1" placeholder="e.g. Build Responsive Landing Page in React" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Category</label>
              <select className="sb-input mt-1" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="">Select Category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Work Mode</label>
              <select className="sb-input mt-1" value={form.work_mode} onChange={(e) => setForm({ ...form, work_mode: e.target.value })}>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">On-Site</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Job Description</label>
            <textarea rows={4} required className="sb-input mt-1" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Deliverables</label>
            <textarea rows={2} className="sb-input mt-1" value={form.deliverables} onChange={(e) => setForm({ ...form, deliverables: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Budget (₹)</label>
              <input type="number" required min={1} className="sb-input mt-1" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Budget Type</label>
              <select className="sb-input mt-1" value={form.budget_type} onChange={(e) => setForm({ ...form, budget_type: e.target.value })}>
                <option value="fixed">Fixed Project</option>
                <option value="hourly">Hourly</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Deadline</label>
              <input type="date" className="sb-input mt-1" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">District</label>
              <select className="sb-input mt-1" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}>
                {KERALA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Town / Area</label>
              <input className="sb-input mt-1" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Duration Estimate</label>
              <input className="sb-input mt-1" placeholder="e.g. 1-2 weeks" value={form.duration_estimate} onChange={(e) => setForm({ ...form, duration_estimate: e.target.value })} />
            </div>
          </div>
        </div>

        {/* Required Skills */}
        <div className="sb-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Required Skills</h2>
              <p className="text-xs text-slate-500">These skills carry 50% weight in AI matching.</p>
            </div>
            <button type="button" onClick={addReq} className="sb-btn-secondary py-1.5 px-3 text-xs">
              <Plus className="w-3.5 h-3.5" /> Add Skill
            </button>
          </div>
          {reqs.length === 0 ? (
            <p className="text-sm text-slate-500">No skills added yet. Click "Add Skill" above.</p>
          ) : (
            <div className="space-y-3">
              {reqs.map((r, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                  <select className="sb-input sm:col-span-5" value={r.skill} onChange={(e) => updateReq(idx, "skill", e.target.value)}>
                    {skills.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  <select className="sb-input sm:col-span-3" value={r.required_proficiency} onChange={(e) => updateReq(idx, "required_proficiency", e.target.value)}>
                    {PROFICIENCY_LEVELS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                  </select>
                  <label className="sm:col-span-3 inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <input type="checkbox" checked={r.is_mandatory} onChange={(e) => updateReq(idx, "is_mandatory", e.target.checked)} />
                    Mandatory
                  </label>
                  <button type="button" onClick={() => removeReq(idx)} className="sm:col-span-1 p-2 text-slate-400 hover:text-rose-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="submit" disabled={saving} className="sb-btn-primary px-6 py-3">
          <Send className="w-4 h-4" />
          {saving ? "Saving..." : isEdit ? "Update Job Listing" : "Publish Micro-Job"}
        </button>
      </form>
    </div>
  );
}
