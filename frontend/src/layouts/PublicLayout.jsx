import React, { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Menu, Moon, Sun, X, LogOut, LayoutDashboard } from "lucide-react";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { getDashboardPath } from "../utils/constants";

const NAV_LINKS = [
  { to: "/jobs", label: "Explore Jobs" },
  { to: "/skills", label: "Explore Skills" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function PublicLayout() {
  const { user, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#060f1e]">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#0a192f]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? "text-blue-600 dark:text-cyan-400 bg-blue-50 dark:bg-blue-900/20"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <>
                <Link to={getDashboardPath(user.role)} className="sb-btn-primary py-2">
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <button onClick={handleLogout} className="sb-btn-secondary py-2 px-3" title="Logout">
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-cyan-400 transition">
                  Log In
                </Link>
                <Link to="/register/student" className="sb-btn-primary py-2">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button onClick={toggleTheme} className="p-2 rounded-lg text-slate-600 dark:text-slate-300">
              {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button onClick={() => setOpen((o) => !o)} className="p-2 rounded-lg text-slate-700 dark:text-slate-200">
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0a192f] px-4 py-4 space-y-2">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {l.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
              {user ? (
                <>
                  <Link to={getDashboardPath(user.role)} onClick={() => setOpen(false)} className="sb-btn-primary w-full">
                    Go to Dashboard
                  </Link>
                  <button onClick={handleLogout} className="sb-btn-secondary w-full">Log Out</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="sb-btn-secondary w-full">Log In</Link>
                  <Link to="/register/student" onClick={() => setOpen(false)} className="sb-btn-primary w-full">Join as Student</Link>
                  <Link to="/register/business" onClick={() => setOpen(false)} className="sb-btn-secondary w-full">Register Business</Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#0A192F] text-slate-300 border-t border-slate-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <Logo light />
            <p className="text-sm text-slate-400 mt-4 leading-relaxed">
              Connecting Skills. Creating Opportunities. An AI-powered youth employment and micro-job marketplace built for Kerala, India.
            </p>
            <p className="text-xs text-amber-300/90 mt-3">
              B.Sc. Computer Science Final Year Project — demo profiles and listings are clearly labelled.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/jobs" className="hover:text-cyan-400 transition">Explore Jobs</Link></li>
              <li><Link to="/skills" className="hover:text-cyan-400 transition">Popular Skills</Link></li>
              <li><Link to="/how-it-works" className="hover:text-cyan-400 transition">How It Works</Link></li>
              <li><Link to="/about" className="hover:text-cyan-400 transition">About SKILLBRIDGE</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Accounts</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/register/student" className="hover:text-cyan-400 transition">Student Sign Up</Link></li>
              <li><Link to="/register/business" className="hover:text-cyan-400 transition">Business Sign Up</Link></li>
              <li><Link to="/login" className="hover:text-cyan-400 transition">Log In</Link></li>
              <li><Link to="/contact" className="hover:text-cyan-400 transition">Contact Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/privacy" className="hover:text-cyan-400 transition">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-cyan-400 transition">Terms & Conditions</Link></li>
            </ul>
            <p className="text-xs text-slate-500 mt-4">
              AI matching uses only job-relevant skills, proficiency, portfolio, availability, and location compatibility.
            </p>
          </div>
        </div>
        <div className="border-t border-slate-800/80 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} SKILLBRIDGE. Built for youth employment & local businesses across Kerala.
        </div>
      </footer>
    </div>
  );
}
