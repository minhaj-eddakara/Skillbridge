import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, ArrowRight } from "lucide-react";
import api from "../../services/api";
import { PageHeader, PageLoader } from "../../components/UI";

export default function ExploreSkillsPage() {
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/skills/categories/"), api.get("/skills/?is_approved=true")])
      .then(([cRes, sRes]) => {
        setCategories(cRes.data || []);
        setSkills(sRes.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader text="Loading skill catalog..." />;

  const q = search.trim().toLowerCase();
  const filteredCats = categories.filter((c) => {
    if (!q) return true;
    if (c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)) return true;
    return skills.some((s) => s.category === c.id && s.name.toLowerCase().includes(q));
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader
        title="Explore Skill Categories"
        subtitle={`${categories.length} active categories and ${skills.length} approved skills powering our AI matching engine.`}
      />

      <div className="relative max-w-md mb-8">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          className="sb-input pl-10"
          placeholder="Search skills or categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCats.map((cat) => {
          const catSkills = skills.filter((s) => s.category === cat.id);
          return (
            <div key={cat.id} className="sb-card p-6 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{cat.name}</h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-cyan-300">
                  {cat.jobs_count} jobs
                </span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">{cat.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-4 flex-1 content-start">
                {catSkills.map((sk) => (
                  <Link
                    key={sk.id}
                    to={`/jobs?skill=${sk.id}`}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 hover:bg-blue-100 text-slate-700 hover:text-blue-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-blue-900/40 dark:hover:text-cyan-300 transition"
                  >
                    {sk.name}
                  </Link>
                ))}
              </div>
              <Link
                to={`/jobs?category=${cat.id}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline mt-5 pt-3 border-t border-slate-100 dark:border-slate-800"
              >
                Browse {cat.name} jobs <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
