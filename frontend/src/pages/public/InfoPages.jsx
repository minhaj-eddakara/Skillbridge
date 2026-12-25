import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, ShieldCheck, Mail, MapPin, CheckCircle2 } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { PageHeader } from "../../components/UI";

export function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <PageHeader
        title="About SKILLBRIDGE"
        subtitle="Connecting Skills. Creating Opportunities — An AI-Powered Youth Employment Marketplace for Kerala."
      />
      <div className="sb-card p-8 space-y-4 text-slate-600 dark:text-slate-300 leading-relaxed">
        <p>
          <strong>SKILLBRIDGE</strong> is an advanced B.Sc. Computer Science final-year full-stack project designed to solve a real local problem: skilled students and young freelancers often lack accessible channels to earn income, while small businesses across Kerala struggle to find reliable, verified short-term talent.
        </p>
        <p>
          By combining structured skill profiles, independent verification (MCQ assessments and admin-reviewed certificates), public portfolios, and an explainable <strong>TF-IDF + weighted skill-matching engine</strong>, SKILLBRIDGE connects the right youth talent to the right micro-job fairly and transparently.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          {[
            { title: "Local First", desc: "Tailored across all 14 districts of Kerala with remote, hybrid, and on-site modes.", icon: MapPin },
            { title: "Explainable AI", desc: "Uses zero sensitive personal attributes — only skills, proficiency, portfolio, availability, and location.", icon: Sparkles },
            { title: "Trust & Verification", desc: "Clearly separates self-declared skills from assessment/certificate-verified badges.", icon: ShieldCheck },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                <Icon className="w-5 h-5 text-blue-600 dark:text-cyan-400 mb-2" />
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">{c.title}</h3>
                <p className="text-xs mt-1 text-slate-500 dark:text-slate-400">{c.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function HowItWorksPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <PageHeader title="How It Works" subtitle="Transparent workflows for students, businesses, and our AI matching engine." />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="sb-card p-6 space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">For Students & Freelancers</h2>
          {[
            "Register a student account and build your profile with education, location, and availability.",
            "Add your skills with self-declared proficiency levels, or take MCQ tests to earn Verified Badges.",
            "Upload certificates for admin verification and showcase real projects in your public portfolio.",
            "Browse jobs or inspect AI-recommended jobs with match score breakdowns.",
            "Apply, track status updates, complete work, and earn five-star reviews.",
          ].map((s, i) => (
            <p key={i} className="flex gap-2.5 text-sm text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> {s}
            </p>
          ))}
          <Link to="/register/student" className="sb-btn-primary mt-4">Start as Student</Link>
        </div>
        <div className="sb-card p-6 space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">For Businesses & Employers</h2>
          {[
            "Create a business profile highlighting your industry, district, and contact info.",
            "Post micro-jobs specifying required skills, proficiency levels, budget, deadline, and work mode.",
            "View AI-recommended students ranked specifically for each job listing.",
            "Inspect candidate portfolios, verified skill badges, and match explanations.",
            "Shortlist, accept, mark jobs completed, and rate students.",
          ].map((s, i) => (
            <p key={i} className="flex gap-2.5 text-sm text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0 mt-0.5" /> {s}
            </p>
          ))}
          <Link to="/register/business" className="sb-btn-primary mt-4">Start Hiring</Link>
        </div>
      </div>

      <div className="sb-card p-6 sm:p-8 bg-[#0A192F] text-white border-slate-800">
        <h2 className="text-xl font-bold">The AI Matching Formula</h2>
        <p className="text-sm text-slate-300 mt-2">
          Every recommendation score (0–100) combines five normalized, job-relevant factors using scikit-learn TF-IDF cosine similarity for portfolio and semantic alignment:
        </p>
        <div className="mt-4 p-4 rounded-xl bg-white/10 font-mono text-sm text-cyan-300 overflow-x-auto">
          Match Score = (S × 0.50) + (P × 0.20) + (V × 0.15) + (A × 0.10) + (L × 0.05)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-5 text-xs">
          {[
            ["S (50%)", "Skill Overlap & TF-IDF"],
            ["P (20%)", "Proficiency & Verification"],
            ["V (15%)", "Portfolio Cosine Similarity"],
            ["A (10%)", "Availability Fit"],
            ["L (5%)", "Location / Work Mode"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-white/5 border border-white/10 p-3">
              <p className="font-bold text-cyan-400">{k}</p>
              <p className="text-slate-300 mt-0.5">{v}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/reports/contact/", form);
      setDone(true);
      setForm({ name: "", email: "", subject: "", message: "" });
      toast.success("Message received! Our team will review it shortly.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <PageHeader title="Contact Us" subtitle="Questions, feedback, or partnership ideas? Send us a message." />
      <div className="sb-card p-8">
        {done ? (
          <div className="text-center py-8">
            <Mail className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Message Sent!</h3>
            <p className="text-sm text-slate-500 mt-1">Your message has been saved to our database.</p>
            <button onClick={() => setDone(false)} className="sb-btn-secondary mt-5">Send another message</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Name</label>
                <input required className="sb-input mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Email</label>
                <input type="email" required className="sb-input mt-1" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Subject</label>
              <input required className="sb-input mt-1" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Message</label>
              <textarea rows={5} required className="sb-input mt-1" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </div>
            <button type="submit" disabled={loading} className="sb-btn-primary">
              {loading ? "Sending..." : "Send Message"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <PageHeader title="Privacy Policy" subtitle="How SKILLBRIDGE handles your profile, portfolio, and matching data." />
      <div className="sb-card p-8 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <p><strong>1. Data We Collect:</strong> Account credentials (hashed securely with Django PBKDF2), profile details, education, skills, portfolios, certificates, job listings, and application history.</p>
        <p><strong>2. Responsible AI Matching:</strong> Our matching algorithm strictly evaluates job-relevant attributes (skills, proficiency, portfolio relevance, availability, and location/work-mode). Sensitive personal characteristics are never collected or used in ranking.</p>
        <p><strong>3. Privacy Controls:</strong> Students can toggle public visibility for their portfolio and individual project items at any time.</p>
        <p><strong>4. Security:</strong> Protected APIs enforce role-based access control, JWT authentication, input validation, and upload restrictions.</p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <PageHeader title="Terms and Conditions" subtitle="Usage guidelines for students, businesses, and platform moderators." />
      <div className="sb-card p-8 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <p><strong>1. Honest Representation:</strong> Students must provide truthful skill declarations and authentic certificates. Fraudulent uploads may result in account suspension.</p>
        <p><strong>2. Legitimate Listings:</strong> Businesses must post accurate micro-job briefs, budgets, and deadlines. Spam or exploitative listings may be flagged and removed by administrators.</p>
        <p><strong>3. Reviews:</strong> Written reviews are permitted only between verified participants of a completed job and remain subject to moderation.</p>
        <p><strong>4. Academic Demo Notice:</strong> Development demo records on SKILLBRIDGE are clearly labelled and represent illustrative examples only.</p>
      </div>
    </div>
  );
}
