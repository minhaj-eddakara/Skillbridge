import React, { useEffect, useState } from "react";
import { Search, UserCheck, UserX } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { DemoBadge, PageHeader, PageLoader } from "../../components/UI";
import { formatDate } from "../../utils/constants";

export default function AdminUsersPage({ role = "student" }) {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/reports/admin/users/", { params: { role, search } });
      setUsers(data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [role]);

  const toggleActive = async (u) => {
    try {
      await api.patch("/reports/admin/users/", { user_id: u.id, is_active: !u.is_active });
      toast.success(`${u.full_name} ${!u.is_active ? "activated" : "deactivated"}.`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={role === "business" ? "Manage Businesses" : "Manage Students"}
        subtitle={`Review accounts, verification status, and activate/suspend users (${users.length} shown).`}
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
        className="flex gap-2 max-w-md"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input className="sb-input pl-10" placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button type="submit" className="sb-btn-secondary">Search</button>
      </form>

      {loading ? (
        <PageLoader text="Loading users..." />
      ) : (
        <div className="sb-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                {role === "business" && <th className="p-4">Company</th>}
                <th className="p-4">Joined</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-slate-100 dark:border-slate-800/60 last:border-0">
                  <td className="p-4 font-semibold flex items-center gap-2">
                    {u.full_name}
                    {u.is_demo && <DemoBadge label="Demo" />}
                  </td>
                  <td className="p-4 text-slate-500">{u.email}</td>
                  {role === "business" && <td className="p-4">{u.company_name || "—"}</td>}
                  <td className="p-4 text-xs text-slate-500">{formatDate(u.created_at)}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${u.is_active ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" : "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300"}`}>
                      {u.is_active ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={() => toggleActive(u)} className="sb-btn-secondary py-1.5 px-3 text-xs">
                      {u.is_active ? <><UserX className="w-3.5 h-3.5" /> Suspend</> : <><UserCheck className="w-3.5 h-3.5" /> Activate</>}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
