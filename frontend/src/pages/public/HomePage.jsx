import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Sparkles,
  Users,
  ShieldCheck,
  Zap,
  Target,
  FolderKanban,
} from "lucide-react";
import api from "../../services/api";
import JobCard from "../../components/JobCard";
import { DemoBadge } from "../../components/UI";

const DEMO_STORIES = [
  {
    name: "Arjun Nair",
    role: "B.Sc. CS Student, Kochi",
    quote: "Verified my React & Django skills through assessments and landed three micro-projects with Kerala SMEs.",
    earned: "Demo Profile",
  },
  {
    name: "Meera Krishnan",
    role: "UI/UX Student, Trivandrum",
    quote: "My Figma portfolio matched me automatically with a tourism booking redesign — zero cold messaging.",
    earned: "Demo Profile",
  },
  {
    name: "Faisal Rahman",
    role: "BCA Student, Kozhikode",
    quote: "Editing short Instagram reels for local brands helped me build a real client portfolio alongside classes.",
    earned: "Demo Profile",
  },
];

export default function HomePage() {
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [featuredJobs, setFeaturedJobs] = useState([]);

  useEffect(() => {
    api.get("/reports/public-stats/").then((r) => setStats(r.data)).catch(() => {});
    api.get("/skills/categories/").then((r) => setCategories((r.data || []).slice(0, 8))).catch(() => {});
    api.get("/jobs/?is_featured=true&page_size=6").then((r) => setFeaturedJobs(r.data?.results || [])).catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#0A192F] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(37,99,235,0.28),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(6,182,212,0.22),transparent_45%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 border border-white/15 text-cyan-300 mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Powered Micro-Job Marketplace for Kerala
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Your Skills. Your Opportunities.{" "}
              <span className="text-cyan-400">Your Income.</span>
            </h1>
            <p className="mt-6 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              Discover local opportunities, showcase your talents and turn your skills into real income. SKILLBRIDGE connects ambitious young people with businesses looking for talent.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link to="/jobs" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3.5 text-sm shadow-lg shadow-blue-900/40 transition">
                Find Jobs
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/register/business" className="inline-flex items-center gap-2 rounded-xl border border-slate-600 hover:border-cyan-400 bg-white/5 hover:bg-white/10 text-white font-semibold px-6 py-3.5 text-sm transition">
                Hire Talent
              </Link>
            </div>
            <p className="mt-5 text-xs text-slate-400">
              Transparent matching: 50% Skill Overlap • 20% Proficiency • 15% Portfolio (TF-IDF) • 10% Availability • 5% Location
            </p>
          </div>
        </div>
      </section>

      {/* Platform Statistics (live from DB) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Registered Students", val: stats?.total_students ?? "—", icon: Users },
            { label: "Partner Businesses", val: stats?.total_businesses ?? "—", icon: Building2 },
            { label: "Open Micro-Jobs", val: stats?.open_jobs ?? "—", icon: Briefcase },
            { label: "Verified Skill Badges", val: stats?.verified_badges ?? "—", icon: BadgeCheck },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="sb-card p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{s.val}</p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-[11px] text-slate-400 mt-2 text-right">
          Live counts from SKILLBRIDGE database (includes clearly labelled development demo records).
        </p>
      </section>

      {/* How SKILLBRIDGE Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">How SKILLBRIDGE Works</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2">
            From showcasing verified skills to completing paid local and remote micro-jobs.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: "01", title: "Build Your Profile", desc: "Add education, skills, proficiency, GitHub/LinkedIn, and portfolio projects.", icon: FolderKanban },
            { step: "02", title: "Verify Your Skills", desc: "Pass quick MCQ assessments or upload certificates for admin-verified badges.", icon: BadgeCheck },
            { step: "03", title: "Get AI-Matched", desc: "Our TF-IDF & weighted engine recommends the best-fit jobs or candidates with full explanations.", icon: Sparkles },
            { step: "04", title: "Deliver & Earn", desc: "Complete projects, track milestones, and build five-star reviews.", icon: CheckCircle2 },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="sb-card p-6 relative">
                <span className="text-xs font-extrabold text-cyan-600 dark:text-cyan-400 tracking-widest">STEP {item.step}</span>
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-cyan-400 flex items-center justify-center my-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Popular Skill Categories */}
      <section className="bg-white dark:bg-[#0a192f] border-y border-slate-200/70 dark:border-slate-800/70 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Popular Skill Categories</h2>
              <p className="text-slate-500 dark:text-slate-400 mt-1">Explore high-demand digital and practical services across Kerala.</p>
            </div>
            <Link to="/skills" className="text-sm font-bold text-blue-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1">
              View all skills <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/jobs?category=${cat.id}`}
                className="sb-card p-5 hover:border-blue-400 dark:hover:border-cyan-500 hover:shadow-md group"
              >
                <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">{cat.description}</p>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mt-4">
                  <span>{cat.skills_count} skills</span>
                  <span className="text-blue-600 dark:text-cyan-400">{cat.jobs_count} open jobs</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Micro-Jobs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Featured Micro-Jobs</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Short-term projects posted by local businesses and startups.</p>
          </div>
          <Link to="/jobs" className="text-sm font-bold text-blue-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1">
            Browse all jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </section>

      {/* Why Choose SKILLBRIDGE */}
      <section className="bg-slate-100/70 dark:bg-[#081529] py-16 border-y border-slate-200/70 dark:border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Why Choose SKILLBRIDGE?
              </h2>
              <p className="text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                Built specifically to bridge the gap between talented students/youth in Kerala and small businesses that need affordable, verified, short-term expertise.
              </p>
              <div className="mt-8 space-y-4">
                {[
                  { title: "Explainable AI Matching", desc: "Every match score shows exact matching skills, missing skills, and component weights — no black box.", icon: Target },
                  { title: "Verified vs Self-Declared Skills", desc: "Independent MCQ assessments and admin-reviewed certificates earn clear verification badges.", icon: ShieldCheck },
                  { title: "Fair & Bias-Aware", desc: "Matching never uses sensitive personal traits — strictly skills, proficiency, portfolio, availability, and location.", icon: Zap },
                ].map((f) => {
                  const Icon = f.icon;
                  return (
                    <div key={f.title} className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white">{f.title}</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{f.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Business Benefits Card */}
            <div className="sb-card p-8 bg-[#0A192F] text-white border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">For Businesses & SMEs</span>
              <h3 className="text-2xl font-extrabold mt-2">Hire Local Verified Talent Faster</h3>
              <ul className="mt-6 space-y-3 text-sm text-slate-300">
                {[
                  "Post fixed or hourly micro-jobs in under 2 minutes.",
                  "Instantly view AI-ranked candidates tailored to your brief.",
                  "Inspect public portfolios and independently verified skill badges.",
                  "Shortlist, accept, track completion, and leave verified reviews.",
                ].map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <Link to="/register/business" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-5 py-3 text-sm transition">
                Create Business Account
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Student Stories (clearly labelled) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-10">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Student Success Stories</h2>
              <DemoBadge label="Demo Content" />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Illustrative sample stories shown for demonstration until genuine student testimonials are published.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEMO_STORIES.map((st) => (
            <div key={st.name} className="sb-card p-6 flex flex-col">
              <DemoBadge label={st.earned} />
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-4 leading-relaxed flex-1">"{st.quote}"</p>
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <p className="font-bold text-slate-900 dark:text-white text-sm">{st.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{st.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#0A192F] via-[#112240] to-blue-900 text-white p-10 sm:p-14 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Ready to bridge your skills to real opportunities?</h2>
          <p className="text-slate-300 mt-3 max-w-2xl mx-auto">
            Join SKILLBRIDGE today as a student looking for micro-jobs or as a business searching for verified local talent.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/register/student" className="rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3 text-sm transition">
              Join as Student
            </Link>
            <Link to="/register/business" className="rounded-xl bg-white hover:bg-slate-100 text-[#0A192F] font-semibold px-6 py-3 text-sm transition">
              Post a Micro-Job
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
