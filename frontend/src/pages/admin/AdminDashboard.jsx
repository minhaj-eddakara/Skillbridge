import React, { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import {
  Users,
  Building2,
  Briefcase,
  FileText,
  Award,
  ShieldAlert,
  BadgeCheck,
  CheckCircle2,
} from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { PageHeader, PageLoader, StatCard } from "../../components/UI";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function AdminDashboard({ analyticsOnly = false }) {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/reports/admin/analytics/")
      .then((r) => setData(r.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) return <PageLoader text="Loading platform analytics..." />;

  const ov = data.overview;

  const categoryChart = {
    labels: data.category_demand.map((c) => c.name),
    datasets: [
      {
        label: "Open/Total Jobs",
        data: data.category_demand.map((c) => c.jobs_count),
        backgroundColor: "#2563EB",
        borderRadius: 6,
      },
    ],
  };

  const statusChart = {
    labels: data.application_statuses.map((s) => s.status.replace("_", " ").toUpperCase()),
    datasets: [
      {
        data: data.application_statuses.map((s) => s.count),
        backgroundColor: ["#2563EB", "#06B6D4", "#10B981", "#6366F1", "#F59E0B", "#F43F5E", "#64748B"],
      },
    ],
  };

  const skillChart = {
    labels: data.top_skills.map((s) => s.name),
    datasets: [
      {
        label: "Job Demand",
        data: data.top_skills.map((s) => s.demand),
        backgroundColor: "#06B6D4",
        borderRadius: 5,
      },
      {
        label: "Student Supply",
        data: data.top_skills.map((s) => s.supply),
        backgroundColor: "#0A192F",
        borderRadius: 5,
      },
    ],
  };

  const growthChart = {
    labels: data.user_growth.map((g) => g.month),
    datasets: [
      {
        label: "Students",
        data: data.user_growth.map((g) => g.students),
        borderColor: "#2563EB",
        backgroundColor: "rgba(37,99,235,0.15)",
        tension: 0.35,
      },
      {
        label: "Businesses",
        data: data.user_growth.map((g) => g.businesses),
        borderColor: "#06B6D4",
        backgroundColor: "rgba(6,182,212,0.15)",
        tension: 0.35,
      },
    ],
  };

  const districtChart = {
    labels: data.district_jobs.map((d) => d.district),
    datasets: [
      {
        label: "Jobs by District",
        data: data.district_jobs.map((d) => d.count),
        backgroundColor: "#4F46E5",
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={analyticsOnly ? "Platform Analytics" : "Admin Dashboard"}
        subtitle="Live database metrics across students, businesses, micro-jobs, verification, and skill demand."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Registered Students" value={ov.total_students} icon={Users} accent="blue" />
        <StatCard label="Registered Businesses" value={ov.total_businesses} icon={Building2} accent="cyan" />
        <StatCard label="Total Jobs" value={ov.total_jobs} icon={Briefcase} accent="indigo" sublabel={`${ov.active_jobs} active • ${ov.completed_jobs} completed`} />
        <StatCard label="Total Applications" value={ov.total_applications} icon={FileText} accent="emerald" />
      </div>

      {!analyticsOnly && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Pending Certificates" value={ov.pending_certificates} icon={Award} accent="amber" />
          <StatCard label="Open Reports" value={ov.open_reports} icon={ShieldAlert} accent="rose" />
          <StatCard label="Pending Custom Skills" value={ov.pending_skills} icon={BadgeCheck} accent="cyan" />
          <StatCard label="Verified Skill Badges" value={ov.verified_skill_badges} icon={CheckCircle2} accent="emerald" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="sb-card p-5 lg:col-span-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Jobs by Skill Category</h2>
          <div className="h-72">
            <Bar data={categoryChart} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>
        <div className="sb-card p-5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Application Status Breakdown</h2>
          <div className="h-72 flex items-center justify-center">
            {data.application_statuses.length > 0 ? (
              <Doughnut data={statusChart} options={{ responsive: true, maintainAspectRatio: false }} />
            ) : (
              <p className="text-sm text-slate-500">No applications yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="sb-card p-5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Skill Demand vs Student Supply</h2>
          <div className="h-72">
            <Bar data={skillChart} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>
        <div className="sb-card p-5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">User Growth Trend</h2>
          <div className="h-72">
            <Line data={growthChart} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>
      </div>

      {analyticsOnly && (
        <div className="sb-card p-5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Micro-Job Distribution Across Kerala Districts</h2>
          <div className="h-72">
            <Bar data={districtChart} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>
      )}
    </div>
  );
}
