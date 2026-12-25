import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Logo from "../../components/Logo";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import api, { getErrorMessage } from "../../services/api";
import { KERALA_DISTRICTS, getDashboardPath } from "../../utils/constants";

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <div className="sb-card w-full max-w-md p-8">
        <div className="flex justify-center mb-6">
          <Link to="/"><Logo /></Link>
        </div>
        <h1 className="text-2xl font-extrabold text-center text-slate-900 dark:text-white tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-center text-slate-500 dark:text-slate-400 mt-1.5">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.full_name}!`);
      navigate(getDashboardPath(user.role));
    } catch (err) {
      toast.error(getErrorMessage(err, "Invalid email or password."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Sign in to SKILLBRIDGE" subtitle="Access your dashboard, AI matches, and messages.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Email Address</label>
          <input type="email" required className="sb-input mt-1" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Password</label>
            <Link to="/forgot-password" className="text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:underline">Forgot password?</Link>
          </div>
          <input type="password" required className="sb-input mt-1" placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <button type="submit" disabled={loading} className="sb-btn-primary w-full py-3">
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
      <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 text-center text-sm text-slate-500">
        New to SKILLBRIDGE?{" "}
        <Link to="/register/student" className="font-semibold text-blue-600 dark:text-cyan-400 hover:underline">Student Sign Up</Link>
        {" • "}
        <Link to="/register/business" className="font-semibold text-blue-600 dark:text-cyan-400 hover:underline">Business Sign Up</Link>
      </div>
    </AuthShell>
  );
}

export function RegisterStudentPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    district: "Ernakulam",
    education: "",
    institution: "",
    password: "",
    confirm_password: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      toast.error("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await register({ ...form, role: "student" });
      toast.success("Account created! Complete your profile and skills to get matched.");
      navigate("/student/dashboard");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Student / Talent Registration" subtitle="Turn your skills into verified income opportunities.">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Full Name</label>
          <input required className="sb-input mt-1" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Email Address</label>
          <input type="email" required className="sb-input mt-1" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Phone</label>
            <input className="sb-input mt-1" placeholder="+91 ..." value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">District</label>
            <select className="sb-input mt-1" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}>
              {KERALA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Course / Degree</label>
            <input className="sb-input mt-1" placeholder="e.g. B.Sc. CS" value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">College / Institution</label>
            <input className="sb-input mt-1" value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Password</label>
            <input type="password" minLength={8} required className="sb-input mt-1" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Confirm</label>
            <input type="password" minLength={8} required className="sb-input mt-1" value={form.confirm_password} onChange={(e) => setForm({ ...form, confirm_password: e.target.value })} />
          </div>
        </div>
        <button type="submit" disabled={loading} className="sb-btn-primary w-full py-3 mt-2">
          {loading ? "Creating account..." : "Create Student Account"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">
        Already have an account? <Link to="/login" className="font-semibold text-blue-600 dark:text-cyan-400 hover:underline">Log in</Link>
      </p>
    </AuthShell>
  );
}

export function RegisterBusinessPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    company_name: "",
    industry: "",
    email: "",
    phone: "",
    district: "Ernakulam",
    password: "",
    confirm_password: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      toast.error("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await register({ ...form, role: "business" });
      toast.success("Business account created! Post your first micro-job.");
      navigate("/business/dashboard");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Business / Employer Registration" subtitle="Connect with skilled, verified youth talent across Kerala.">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Business / Company Name</label>
          <input required className="sb-input mt-1" value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Your Name</label>
            <input required className="sb-input mt-1" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Industry</label>
            <input className="sb-input mt-1" placeholder="e.g. Retail, Tech" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Business Email</label>
          <input type="email" required className="sb-input mt-1" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Phone</label>
            <input className="sb-input mt-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">District</label>
            <select className="sb-input mt-1" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}>
              {KERALA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Password</label>
            <input type="password" minLength={8} required className="sb-input mt-1" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Confirm</label>
            <input type="password" minLength={8} required className="sb-input mt-1" value={form.confirm_password} onChange={(e) => setForm({ ...form, confirm_password: e.target.value })} />
          </div>
        </div>
        <button type="submit" disabled={loading} className="sb-btn-primary w-full py-3 mt-2">
          {loading ? "Creating account..." : "Create Business Account"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">
        Looking for jobs instead? <Link to="/register/student" className="font-semibold text-blue-600 dark:text-cyan-400 hover:underline">Register as Student</Link>
      </p>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/password-reset/", { email });
      setSent(data);
      toast.success("Password reset request processed.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Reset Password" subtitle="Enter your account email to generate a reset link.">
      {sent ? (
        <div className="space-y-4 text-sm">
          <p className="text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 p-3.5 rounded-xl">{sent.message}</p>
          {sent.dev_reset_uid && sent.dev_reset_token && (
            <Link
              to={`/reset-password?uid=${encodeURIComponent(sent.dev_reset_uid)}&token=${encodeURIComponent(sent.dev_reset_token)}`}
              className="sb-btn-primary w-full"
            >
              Continue to Reset Password (Dev Mode)
            </Link>
          )}
          <Link to="/login" className="sb-btn-secondary w-full">Back to Login</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" required className="sb-input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit" disabled={loading} className="sb-btn-primary w-full">
            {loading ? "Sending..." : "Request Reset Link"}
          </button>
          <div className="text-center">
            <Link to="/login" className="text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:underline">Back to Login</Link>
          </div>
        </form>
      )}
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/password-reset/confirm/", {
        uid: params.get("uid"),
        token: params.get("token"),
        new_password: newPassword,
      });
      toast.success("Password reset successfully! Please log in.");
      navigate("/login");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Choose New Password" subtitle="Must be at least 8 characters long.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="password" minLength={8} required className="sb-input" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        <button type="submit" disabled={loading} className="sb-btn-primary w-full">
          {loading ? "Resetting..." : "Update Password"}
        </button>
      </form>
    </AuthShell>
  );
}
