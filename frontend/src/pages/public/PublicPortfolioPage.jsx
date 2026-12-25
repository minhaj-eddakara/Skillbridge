import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  MapPin,
  GraduationCap,
  Github,
  Linkedin,
  Globe,
  ExternalLink,
  Star,
  ArrowLeft,
} from "lucide-react";
import api from "../../services/api";
import { DemoBadge, PageLoader, StarRating, VerifiedBadge } from "../../components/UI";

export default function PublicPortfolioPage() {
  const { studentId } = useParams();
  const [student, setStudent] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/students/${studentId}/`);
        setStudent(data);
        const rev = await api.get(`/reviews/?reviewee=${data.user_id}`);
        setReviews(rev.data?.results || []);
      } catch {
        setStudent(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [studentId]);

  if (loading) return <PageLoader text="Loading candidate portfolio..." />;
  if (!student) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-4 text-center">
        <p className="font-bold text-lg">Candidate profile not found.</p>
        <Link to="/" className="sb-btn-primary mt-4">Go Home</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Link to={-1} onClick={(e) => { e.preventDefault(); window.history.back(); }} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-blue-600">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <div className="sb-card p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start">
        <div className="w-20 h-20 rounded-2xl bg-[#0A192F] text-cyan-400 flex items-center justify-center text-2xl font-extrabold overflow-hidden shrink-0">
          {student.avatar_url ? (
            <img src={student.avatar_url} alt={student.full_name} className="w-full h-full object-cover" />
          ) : (
            student.full_name?.[0]?.toUpperCase() || "S"
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{student.full_name}</h1>
            {student.is_demo && <DemoBadge label="Demo Profile" />}
          </div>
          <p className="text-sm font-semibold text-blue-600 dark:text-cyan-400 mt-0.5">{student.headline || "SKILLBRIDGE Talent"}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-3">
            <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {student.location || student.district || "Kerala"}</span>
            {student.education && (
              <span className="inline-flex items-center gap-1"><GraduationCap className="w-3.5 h-3.5" /> {student.education}{student.institution ? `, ${student.institution}` : ""}</span>
            )}
            <span className="inline-flex items-center gap-1"><Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> {student.average_rating} ({student.reviews_count} reviews)</span>
          </div>
          {student.bio && <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">{student.bio}</p>}
          <div className="flex flex-wrap gap-2 mt-4">
            {student.github_url && (
              <a href={student.github_url} target="_blank" rel="noreferrer" className="sb-btn-secondary py-1.5 px-3 text-xs">
                <Github className="w-3.5 h-3.5" /> GitHub
              </a>
            )}
            {student.linkedin_url && (
              <a href={student.linkedin_url} target="_blank" rel="noreferrer" className="sb-btn-secondary py-1.5 px-3 text-xs">
                <Linkedin className="w-3.5 h-3.5" /> LinkedIn
              </a>
            )}
            {student.website_url && (
              <a href={student.website_url} target="_blank" rel="noreferrer" className="sb-btn-secondary py-1.5 px-3 text-xs">
                <Globe className="w-3.5 h-3.5" /> Website
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="sb-card p-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">Skills & Verification Status</h2>
        <div className="flex flex-wrap gap-2.5">
          {student.skills?.length > 0 ? (
            student.skills.map((s) => (
              <div key={s.id} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                <span className="text-slate-900 dark:text-white">{s.skill_name}</span>
                <span className="text-slate-400">{s.proficiency_label}</span>
                {s.is_verified ? (
                  <VerifiedBadge source={s.verified_source} />
                ) : (
                  <span className="text-[10px] text-slate-400 italic">Self-declared</span>
                )}
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">No skills added yet.</p>
          )}
        </div>
      </div>

      {/* Portfolio */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Public Portfolio Projects</h2>
        {!student.is_portfolio_public ? (
          <div className="sb-card p-6 text-sm text-slate-500">This student has set their portfolio visibility to private.</div>
        ) : student.portfolios?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {student.portfolios.map((p) => (
              <div key={p.id} className="sb-card overflow-hidden flex flex-col">
                {p.image_url && <img src={p.image_url} alt={p.title} className="w-full h-44 object-cover" />}
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-bold text-slate-900 dark:text-white">{p.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 flex-1">{p.description}</p>
                  {p.technologies?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {p.technologies.map((t) => (
                        <span key={t} className="px-2 py-0.5 rounded-md text-[11px] bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-cyan-300 font-medium">{t}</span>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-3 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold">
                    {p.project_url && (
                      <a href={p.project_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-600 dark:text-cyan-400 hover:underline">
                        Live Demo <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {p.github_url && (
                      <a href={p.github_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:underline">
                        GitHub <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="sb-card p-6 text-sm text-slate-500">No public portfolio projects uploaded yet.</div>
        )}
      </div>

      {/* Reviews */}
      {reviews.length > 0 && (
        <div className="sb-card p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Client Reviews</h2>
          {reviews.map((r) => (
            <div key={r.id} className="border-t border-slate-100 dark:border-slate-800 pt-3 first:border-0 first:pt-0">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-slate-900 dark:text-white">{r.reviewer_name}</p>
                <StarRating value={r.rating} size={14} />
              </div>
              <p className="text-xs text-slate-500">{r.job_title}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{r.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
