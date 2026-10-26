import { Bell, CheckCheck } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { assetUrl } from "../api/axios";
import { markAllRead, markNotificationRead } from "../features/notifications/notificationSlice";
import { EmptyState } from "../components/EmptyState";

const initials = (name) => (name || "B").slice(0, 1).toUpperCase();
const formatTime = (value) => value ? new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "Recently";

export const NotificationsPageImproved = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading } = useSelector((state) => state.notifications);
  const open = async (item) => {
    if (!item.read) await dispatch(markNotificationRead(item._id));
    if (item.conversation) navigate(`/inbox?conversation=${item.conversation}`);
    else if (item.project) navigate(`/projects/${item.project}`);
    else if (item.type === "connection") navigate("/network");
  };
  return <div className="mx-auto max-w-3xl space-y-6"><div className="flex items-end justify-between gap-4"><div><p className="eyebrow">Notifications</p><h1 className="page-title">Stay in the loop.</h1><p className="mt-2 text-slate-400">Messages, connections, and project activity that need your attention.</p></div>{items.some((item) => !item.read) && <button type="button" className="btn-ghost" onClick={() => dispatch(markAllRead())}><CheckCheck size={16} /> Mark all read</button>}</div>{loading ? <div className="h-32 animate-pulse rounded-xl bg-white/[0.05]" /> : items.length ? <div className="space-y-2">{items.map((item) => <button type="button" key={item._id} onClick={() => open(item)} className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition hover:border-brand/40 ${item.read ? "border-white/10 bg-white/[0.03]" : "border-brand/30 bg-brand/[0.08]"}`}><div className="avatar h-10 w-10 overflow-hidden">{item.actor?.avatar ? <img src={assetUrl(item.actor.avatar)} alt="" className="h-full w-full object-cover" /> : item.actor ? initials(item.actor.name) : <Bell size={17} />}</div><div className="min-w-0 flex-1"><p className="text-sm text-slate-200">{item.message || item.type || "You have a new update."}</p><p className="mt-1 text-xs text-slate-500">{formatTime(item.createdAt)}</p></div>{!item.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-mint" aria-label="Unread" />}</button>)}</div> : <EmptyState title="You’re all caught up" description="Messages, connection requests, and project activity will appear here." />}</div>;
};
