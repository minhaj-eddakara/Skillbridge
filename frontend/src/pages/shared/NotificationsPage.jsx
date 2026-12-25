import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import { EmptyState, PageHeader, PageLoader } from "../../components/UI";
import { useToast } from "../../context/ToastContext";
import { timeAgo } from "../../utils/constants";

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/notifications/");
      setItems(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id) => {
    try {
      await api.post(`/notifications/${id}/mark-read/`);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const markAllRead = async () => {
    try {
      await api.post("/notifications/mark-all-read/");
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
      toast.success("All notifications marked as read.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/notifications/${id}/`);
      setItems((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader text="Loading notifications..." />;

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Stay updated on job recommendations, application status, and reviews."
        action={
          items.some((i) => !i.is_read) && (
            <button onClick={markAllRead} className="sb-btn-secondary">
              <CheckCheck className="w-4 h-4" />
              Mark all read
            </button>
          )
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="New job recommendations, application updates, and reviews will appear here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`sb-card p-4 flex items-start justify-between gap-4 ${
                !n.is_read ? "border-l-4 border-l-blue-600 dark:border-l-cyan-400" : "opacity-80"
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</span>
                  {!n.is_read && <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-cyan-400" />}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{n.message}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                  <span>{timeAgo(n.created_at)}</span>
                  {n.link && (
                    <Link to={n.link} onClick={() => !n.is_read && markRead(n.id)} className="text-blue-600 dark:text-cyan-400 font-semibold hover:underline">
                      Open
                    </Link>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1">
                {!n.is_read && (
                  <button onClick={() => markRead(n.id)} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Mark read">
                    <CheckCheck className="w-4 h-4" />
                  </button>
                )}
                <button onClick={() => remove(n.id)} className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30" title="Delete">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
