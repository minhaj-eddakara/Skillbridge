import React, { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  User,
  Wrench,
  FolderKanban,
  Briefcase,
  Sparkles,
  FileText,
  Award,
  BadgeCheck,
  Bell,
  Settings,
  Building2,
  PlusCircle,
  Users,
  Star,
  ShieldAlert,
  BarChart3,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  Home,
} from "lucide-react";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../services/api";

const MENU_BY_ROLE = {
  student: [
    { to: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/student/profile", label: "My Profile", icon: User },
    { to: "/student/skills", label: "My Skills", icon: Wrench },
    { to: "/student/portfolio", label: "My Portfolio", icon: FolderKanban },
    { to: "/student/jobs", label: "Find Jobs", icon: Briefcase },
    { to: "/student/recommended", label: "Recommended Jobs", icon: Sparkles },
    { to: "/student/applications", label: "My Applications", icon: FileText },
    { to: "/student/assessments", label: "Skill Assessments", icon: BadgeCheck },
    { to: "/student/certificates", label: "Certificates", icon: Award },
    { to: "/student/notifications", label: "Notifications", icon: Bell, badge: true },
    { to: "/student/settings", label: "Settings", icon: Settings },
  ],
  business: [
    { to: "/business/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/business/profile", label: "Business Profile", icon: Building2 },
    { to: "/business/post-job", label: "Post a Job", icon: PlusCircle },
    { to: "/business/jobs", label: "Manage Jobs", icon: Briefcase },
    { to: "/business/applicants", label: "Applicants", icon: FileText },
    { to: "/business/recommended", label: "Recommended Talent", icon: Sparkles },
    { to: "/business/reviews", label: "Reviews", icon: Star },
    { to: "/business/notifications", label: "Notifications", icon: Bell, badge: true },
    { to: "/business/settings", label: "Settings", icon: Settings },
  ],
  admin: [
    { to: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/admin/students", label: "Manage Students", icon: Users },
    { to: "/admin/businesses", label: "Manage Businesses", icon: Building2 },
    { to: "/admin/jobs", label: "Manage Jobs", icon: Briefcase },
    { to: "/admin/skills", label: "Manage Skills", icon: Wrench },
    { to: "/admin/certificates", label: "Verify Certificates", icon: Award },
    { to: "/admin/reports", label: "Manage Reports", icon: ShieldAlert },
    { to: "/admin/reviews", label: "Manage Reviews", icon: Star },
    { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/admin/settings", label: "Settings", icon: Settings },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const navigate = useNavigate();

  const items = MENU_BY_ROLE[user?.role] || MENU_BY_ROLE.student;

  useEffect(() => {
    let mounted = true;
    const fetchUnread = async () => {
      try {
        const { data } = await api.get("/notifications/unread-count/");
        if (mounted) setUnread(data.unread_count || 0);
      } catch {
        // ignore
      }
    };
    fetchUnread();
    const timer = setInterval(fetchUnread, 30000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const roleLabel =
    user?.role === "admin" ? "Administrator" : user?.role === "business" ? "Business / Employer" : "Student / Talent";

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0A192F] text-slate-200">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
        <Link to="/" onClick={() => setSidebarOpen(false)}>
          <Logo light />
        </Link>
        <button className="lg:hidden text-slate-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-slate-800/80">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">{roleLabel}</p>
        <p className="text-sm font-bold text-white truncate mt-0.5">{user?.full_name}</p>
        <p className="text-xs text-slate-400 truncate">{user?.email}</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge && unread > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500 text-slate-950">
                  {unread}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800/80 hover:text-white transition"
        >
          <Home className="w-4 h-4" />
          Public Home
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-950/50 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#060f1e]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 sticky top-0 z-30 bg-white/90 dark:bg-[#0a192f]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block text-sm font-medium text-slate-500 dark:text-slate-400">
              Welcome back, <span className="font-bold text-slate-900 dark:text-white">{user?.full_name}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {user?.role !== "admin" && (
              <Link
                to={`/${user?.role}/notifications`}
                className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <Bell className="w-4 h-4" />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-cyan-500" />
                )}
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
