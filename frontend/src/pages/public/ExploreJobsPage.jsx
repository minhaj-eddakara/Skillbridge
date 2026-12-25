import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, Briefcase, ChevronLeft, ChevronRight } from "lucide-react";
import api from "../../services/api";
import JobCard from "../../components/JobCard";
import { EmptyState, PageHeader, PageLoader } from "../../components/UI";
import { KERALA_DISTRICTS } from "../../utils/constants";

export default function ExploreJobsPage({ detailBasePath = "/jobs" }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    district: searchParams.get("district") || "",
    work_mode: searchParams.get("work_mode") || "",
    skill: searchParams.get("skill") || "",
    min_budget: searchParams.get("min_budget") || "",
    max_budget: searchParams.get("max_budget") || "",
    ordering: searchParams.get("ordering") || "-created_at",
  });

  useEffect(() => {
    api.get("/skills/categories/").then((r) => setCategories(r.data || [])).catch(() => {});
    api.get("/skills/?is_approved=true").then((r) => setSkills(r.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const params = { page, page_size: 9 };
        Object.entries(filters).forEach(([k, v]) => {
          if (v) params[k] = v;
        });
        const { data } = await api.get("/jobs/", { params });
        if (active) {
          setJobs(data.results || []);
          setCount(data.count || 0);
        }
      } catch {
        if (active) {
          setJobs([]);
          setCount(0);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchJobs();
    return () => {
      active = false;
    };
  }, [filters, page]);

  const updateFilter = (key, val) => {
    setPage(1);
    const next = { ...filters, [key]: val };
    setFilters(next);
    const sp = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v && !(k === "ordering" && v === "-created_at")) sp.set(k, v);
    });
    setSearchParams(sp);
  };

  const resetFilters = () => {
    setPage(1);
    const empty = {
      search: "",
      category: "",
      district: "",
      work_mode: "",
      skill: "",
      min_budget: "",
      max_budget: "",
      ordering: "-created_at",
    };
    setFilters(empty);
    setSearchParams({});
  };

  const totalPages = Math.max(1, Math.ceil(count / 9));

  return (
    <div className={detailBasePath === "/jobs" ? "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" : ""}>
      <PageHeader
        title="Explore Micro-Jobs"
        subtitle={`${count} open opportunities across Kerala and remote.`}
      />

      {/* Filter Bar */}
      <div className="sb-card p-5 mb-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              className="sb-input pl-10"
              placeholder="Search jobs, skills, or businesses..."
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
            />
          </div>
          <div className="md:col-span-3">
            <select className="sb-input" value={filters.category} onChange={(e) => updateFilter("category", e.target.value)}>
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <select className="sb-input" value={filters.work_mode} onChange={(e) => updateFilter("work_mode", e.target.value)}>
              <option value="">Any Mode</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">On-Site</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <select className="sb-input" value={filters.district} onChange={(e) => updateFilter("district", e.target.value)}>
              <option value="">All Districts</option>
              {KERALA_DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
          <select className="sb-input" value={filters.skill} onChange={(e) => updateFilter("skill", e.target.value)}>
            <option value="">Filter by Skill</option>
            {skills.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <input
            type="number"
            className="sb-input"
            placeholder="Min Budget (₹)"
            value={filters.min_budget}
            onChange={(e) => updateFilter("min_budget", e.target.value)}
          />
          <input
            type="number"
            className="sb-input"
            placeholder="Max Budget (₹)"
            value={filters.max_budget}
            onChange={(e) => updateFilter("max_budget", e.target.value)}
          />
          <select className="sb-input" value={filters.ordering} onChange={(e) => updateFilter("ordering", e.target.value)}>
            <option value="-created_at">Newest First</option>
            <option value="-budget">Highest Budget</option>
            <option value="budget">Lowest Budget</option>
            <option value="deadline">Earliest Deadline</option>
          </select>
          <button onClick={resetFilters} className="sb-btn-secondary">
            <SlidersHorizontal className="w-4 h-4" />
            Reset Filters
          </button>
        </div>
      </div>

      {loading ? (
        <PageLoader text="Finding matching micro-jobs..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs match your filters"
          description="Try clearing a filter or broadening your search term."
          action={<button onClick={resetFilters} className="sb-btn-primary">Clear All Filters</button>}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} detailBasePath={detailBasePath} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-10">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="sb-btn-secondary py-2 px-3"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="sb-btn-secondary py-2 px-3"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
