import React, { useEffect, useState } from "react";
import { BadgeCheck, Clock, CheckCircle2, XCircle, Play } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { PageHeader, PageLoader, VerifiedBadge } from "../../components/UI";
import { formatDate } from "../../utils/constants";

export default function SkillAssessmentsPage() {
  const toast = useToast();
  const [assessments, setAssessments] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeTest, setActiveTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [outcome, setOutcome] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [a, r] = await Promise.all([
        api.get("/assessments/"),
        api.get("/assessments/my-results/"),
      ]);
      setAssessments(a.data || []);
      setResults(r.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startTest = async (id) => {
    try {
      const { data } = await api.get(`/assessments/${id}/`);
      setActiveTest(data);
      setAnswers({});
      setOutcome(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const submitTest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post(`/assessments/${activeTest.id}/submit/`, { answers });
      setOutcome(data);
      if (data.badge_awarded) {
        toast.success(`Passed! Verified badge earned for ${activeTest.skill_name}.`);
      } else {
        toast.info(`Score: ${data.result.percentage}%. Pass mark is ${data.pass_percentage}%.`);
      }
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader text="Loading skill assessments..." />;

  if (activeTest) {
    return (
      <div className="max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase text-blue-600 dark:text-cyan-400">{activeTest.skill_name} • {activeTest.difficulty}</p>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{activeTest.title}</h1>
          </div>
          <button onClick={() => setActiveTest(null)} className="sb-btn-secondary">Exit</button>
        </div>

        {outcome ? (
          <div className="sb-card p-6 space-y-5">
            <div className="text-center py-4">
              {outcome.result.passed ? (
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
              ) : (
                <XCircle className="w-12 h-12 text-rose-500 mx-auto mb-2" />
              )}
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {outcome.result.percentage}% — {outcome.result.passed ? "PASSED!" : "Try Again"}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {outcome.result.score} / {outcome.result.total_points} points (Pass mark: {outcome.pass_percentage}%)
              </p>
              {outcome.badge_awarded && (
                <div className="mt-3"><VerifiedBadge label={`Verified ${activeTest.skill_name} Badge Awarded`} source="assessment" /></div>
              )}
            </div>
            <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-4">
              {activeTest.questions.map((q, idx) => {
                const b = outcome.breakdown.find((item) => item.question_id === q.id);
                return (
                  <div key={q.id} className={`rounded-xl p-4 border text-sm ${b?.is_correct ? "border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/20" : "border-rose-200 bg-rose-50/50 dark:border-rose-800 dark:bg-rose-950/20"}`}>
                    <p className="font-bold text-slate-900 dark:text-white">{idx + 1}. {q.question_text}</p>
                    <p className="text-xs mt-1 text-slate-600 dark:text-slate-300">
                      Correct answer: <strong>{q.options[b?.correct_index]}</strong>
                      {b?.explanation && ` — ${b.explanation}`}
                    </p>
                  </div>
                );
              })}
            </div>
            <button onClick={() => setActiveTest(null)} className="sb-btn-primary">Back to Assessments</button>
          </div>
        ) : (
          <form onSubmit={submitTest} className="space-y-4">
            {activeTest.questions.map((q, idx) => (
              <div key={q.id} className="sb-card p-5 space-y-3">
                <p className="font-bold text-slate-900 dark:text-white text-sm">{idx + 1}. {q.question_text}</p>
                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => (
                    <label
                      key={oIdx}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-sm cursor-pointer transition ${
                        answers[q.id] === oIdx
                          ? "border-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:border-cyan-400"
                          : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q_${q.id}`}
                        checked={answers[q.id] === oIdx}
                        onChange={() => setAnswers((a) => ({ ...a, [q.id]: oIdx }))}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <button type="submit" disabled={submitting} className="sb-btn-primary py-3 px-6">
              {submitting ? "Grading..." : "Submit Assessment"}
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Skill Assessments"
        subtitle="Pass multiple-choice verification tests to earn independently verified skill badges."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {assessments.map((a) => (
          <div key={a.id} className="sb-card p-5 flex flex-col">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-bold text-blue-600 dark:text-cyan-400">{a.skill_name}</span>
              {a.user_passed && <VerifiedBadge label="Passed" source="assessment" />}
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">{a.title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 flex-1">{a.description}</p>
            <div className="flex items-center gap-4 text-xs text-slate-500 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <span>{a.questions_count} MCQs</span>
              <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {a.duration_minutes}m</span>
              <span>Pass {a.pass_percentage}%</span>
            </div>
            {a.user_best_score !== null && (
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-2">
                Best Score: {a.user_best_score}%
              </p>
            )}
            <button onClick={() => startTest(a.id)} className="sb-btn-primary mt-4 w-full">
              <Play className="w-4 h-4" />
              {a.user_passed ? "Retake Test" : "Start Assessment"}
            </button>
          </div>
        ))}
      </div>

      {results.length > 0 && (
        <div className="sb-card p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <BadgeCheck className="w-4 h-4 text-emerald-500" /> Recent Attempts
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-2 pr-4">Assessment</th>
                  <th className="py-2 pr-4">Skill</th>
                  <th className="py-2 pr-4">Score</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 dark:border-slate-800/60 last:border-0">
                    <td className="py-2.5 pr-4 font-semibold">{r.assessment_title}</td>
                    <td className="py-2.5 pr-4">{r.skill_name}</td>
                    <td className="py-2.5 pr-4 font-bold">{r.percentage}%</td>
                    <td className="py-2.5 pr-4">
                      {r.passed ? <VerifiedBadge label="Passed" /> : <span className="text-xs font-semibold text-rose-500">Failed</span>}
                    </td>
                    <td className="py-2.5 text-xs text-slate-500">{formatDate(r.taken_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
