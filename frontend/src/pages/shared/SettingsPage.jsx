import React, { useState } from "react";
import { Lock, Moon, Sun, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useToast } from "../../context/ToastContext";
import api, { getErrorMessage } from "../../services/api";
import { PageHeader } from "../../components/UI";

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const toast = useToast();

  const [account, setAccount] = useState({ full_name: user?.full_name || "", phone: user?.phone || "" });
  const [pw, setPw] = useState({ current_password: "", new_password: "", confirm_password: "" });
  const [savingAcc, setSavingAcc] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const saveAccount = async (e) => {
    e.preventDefault();
    setSavingAcc(true);
    try {
      await api.patch("/auth/me/", account);
      await refreshUser();
      toast.success("Account details updated.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingAcc(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pw.new_password !== pw.confirm_password) {
      toast.error("New passwords do not match.");
      return;
    }
    setSavingPw(true);
    try {
      await api.post("/auth/change-password/", {
        current_password: pw.current_password,
        new_password: pw.new_password,
      });
      setPw({ current_password: "", new_password: "", confirm_password: "" });
      toast.success("Password updated successfully.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader title="Account Settings" subtitle="Manage your account details, security, and display preferences." />

      <div className="space-y-6">
        <form onSubmit={saveAccount} className="sb-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <User className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
            Basic Information
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Full Name</label>
              <input className="sb-input mt-1" value={account.full_name} onChange={(e) => setAccount({ ...account, full_name: e.target.value })} required />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Phone</label>
              <input className="sb-input mt-1" value={account.phone} onChange={(e) => setAccount({ ...account, phone: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Email</label>
              <input className="sb-input mt-1 opacity-70" value={user?.email || ""} disabled />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Role</label>
              <input className="sb-input mt-1 opacity-70 uppercase" value={user?.role || ""} disabled />
            </div>
          </div>
          <button type="submit" disabled={savingAcc} className="sb-btn-primary">
            {savingAcc ? "Saving..." : "Save Changes"}
          </button>
        </form>

        <form onSubmit={changePassword} className="sb-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Lock className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
            Change Password
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Current Password</label>
              <input type="password" className="sb-input mt-1" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} required />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">New Password</label>
              <input type="password" minLength={8} className="sb-input mt-1" value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} required />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Confirm Password</label>
              <input type="password" minLength={8} className="sb-input mt-1" value={pw.confirm_password} onChange={(e) => setPw({ ...pw, confirm_password: e.target.value })} required />
            </div>
          </div>
          <button type="submit" disabled={savingPw} className="sb-btn-primary">
            {savingPw ? "Updating..." : "Update Password"}
          </button>
        </form>

        <div className="sb-card p-6 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Appearance</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Switch between light mode and deep navy dark mode.
            </p>
          </div>
          <button onClick={toggleTheme} className="sb-btn-secondary">
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {dark ? "Light Mode" : "Dark Mode"}
          </button>
        </div>
      </div>
    </div>
  );
}
