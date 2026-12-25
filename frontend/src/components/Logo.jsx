import React from "react";

export default function Logo({ compact = false, light = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="36"
        height="36"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-label="SKILLBRIDGE Logo"
      >
        <rect width="40" height="40" rx="10" fill={light ? "#112240" : "#0A192F"} />
        {/* Bridge arch connecting two talent/business nodes */}
        <path
          d="M8 26C12 16 28 16 32 26"
          stroke="#2563EB"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M12 26C15 20.5 25 20.5 28 26"
          stroke="#06B6D4"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="2 3"
        />
        <line x1="8" y1="26" x2="32" y2="26" stroke="#93C5FD" strokeWidth="1.5" strokeLinecap="round" />
        {/* Left & Right network nodes + Apex spark */}
        <circle cx="9" cy="26" r="3" fill="#06B6D4" />
        <circle cx="31" cy="26" r="3" fill="#2563EB" />
        <circle cx="20" cy="14" r="3.2" fill="#FFFFFF" stroke="#06B6D4" strokeWidth="1.8" />
      </svg>
      {!compact && (
        <div className="leading-none">
          <div className={`font-extrabold tracking-tight text-lg ${light ? "text-white" : "text-[#0A192F] dark:text-white"}`}>
            SKILL<span className="text-blue-600 dark:text-cyan-400">BRIDGE</span>
          </div>
          <div className={`text-[9px] font-medium tracking-wider uppercase mt-0.5 ${light ? "text-slate-300" : "text-slate-500 dark:text-slate-400"}`}>
            Skills • Opportunities
          </div>
        </div>
      )}
    </div>
  );
}
