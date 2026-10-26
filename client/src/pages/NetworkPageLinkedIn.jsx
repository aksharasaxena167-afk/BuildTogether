import { useEffect, useMemo, useState } from "react";
import { Check, Link2, MessageCircle, Search, UserMinus, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { assetUrl } from "../api/axios";
import { fetchConnections, fetchTeammates, sendConnectionRequest, updateConnectionRequest } from "../features/users/userSlice";
import { openConversation } from "../features/direct/directSlice";
import { EmptyState } from "../components/EmptyState";

const tabs = [["discover", "Discover people"], ["incoming", "Received requests"], ["outgoing", "Sent requests"], ["connections", "My connections"]];
const initials = (name) => (name || "Builder").split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();

const PersonIdentity = ({ person }) => <Link to={`/profile/${person._id}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1 text-left outline-none transition hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-brand">
  <div className="avatar h-12 w-12 shrink-0 overflow-hidden">{person.avatar ? <img src={assetUrl(person.avatar)} alt="" className="h-full w-full object-cover" /> : initials(person.name)}</div>
  <div className="min-w-0"><p className="truncate font-semibold text-white hover:text-brand">{person.name}</p><p className="truncate text-sm text-slate-400">{person.headline || person.college || person.company || "Builder"}</p><p className="mt-1 truncate text-xs text-mint">{person.skills?.slice(0, 3).join(" · ") || "Skills not added"}</p></div>
</Link>;

export const NetworkPageLinkedIn = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { teammates, connections, profile, loading } = useSelector((state) => state.users);
  const [tab, setTab] = useState("discover");
  const [query, setQuery] = useState("");

  const refreshNetwork = async () => { await Promise.all([dispatch(fetchConnections()), dispatch(fetchTeammates())]); };
  useEffect(() => { refreshNetwork(); }, [dispatch]);

  const excludedIds = useMemo(() => new Set([
    String(profile?._id || ""),
    ...connections.incoming.map((item) => String(item.requester?._id || item.requester)),
    ...connections.outgoing.map((item) => String(item.recipient?._id || item.recipient)),
    ...connections.connections.map((item) => String(item.user?._id || item.user))
  ]), [profile, connections]);
  const filtered = useMemo(() => teammates.filter((person) => {
    if (excludedIds.has(String(person._id))) return false;
    return `${person.name} ${person.headline || ""} ${person.college || ""} ${person.company || ""} ${(person.skills || []).join(" ")}`.toLowerCase().includes(query.toLowerCase());
  }), [teammates, excludedIds, query]);

  const message = async (id) => { try { const conversation = await dispatch(openConversation(id)).unwrap(); navigate(`/inbox?conversation=${conversation._id}`); } catch (error) { toast.error(error?.message || "Could not open conversation"); } };
  const act = async (requestId, action) => { try { await dispatch(updateConnectionRequest({ requestId, action })).unwrap(); await refreshNetwork(); toast.success(action === "accept" ? "Connection accepted" : action === "remove" ? "Connection removed" : "Request cancelled"); } catch (error) { toast.error(error?.message || "Could not update connection"); } };
  const connect = async (id) => { try { await dispatch(sendConnectionRequest(id)).unwrap(); await refreshNetwork(); toast.success("Connection request sent"); } catch (error) { toast.error(error?.message || "Could not send connection request"); } };

  return <div className="mx-auto max-w-6xl space-y-6">
    <div><p className="eyebrow">Network</p><h1 className="page-title">Build your network.</h1><p className="mt-2 text-slate-400">Connect with builders whose skills complement yours.</p></div>
    <div className="glass flex items-center gap-3 rounded-xl p-3"><Search size={18} className="text-slate-500" /><input className="w-full bg-transparent text-sm text-white outline-none" aria-label="Search people and skills" placeholder="Search people and skills" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
    <div className="flex gap-2 overflow-x-auto border-b border-white/10" role="tablist" aria-label="Network views">{tabs.map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={tab === value} className={`filter-tab ${tab === value ? "filter-tab-active" : ""}`} onClick={() => setTab(value)}>{label}</button>)}</div>
    {loading ? <div className="h-32 animate-pulse rounded-xl bg-white/[0.05]" /> : tab === "discover" ? <section className="glass space-y-3 rounded-xl p-5">{filtered.length ? filtered.map((person) => <div key={person._id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4"><PersonIdentity person={person} /><div className="flex shrink-0 gap-2"><button type="button" className="btn-primary px-3" onClick={() => connect(person._id)}><Link2 size={15} /> Connect</button><button type="button" className="btn-ghost px-3" onClick={() => message(person._id)}><MessageCircle size={15} /> Message</button></div></div>) : <EmptyState title="No new people to discover" description="People with existing connections or pending requests appear in their respective tabs." />}</section> : tab === "incoming" ? <RequestList items={connections.incoming} incoming onAction={act} /> : tab === "outgoing" ? <RequestList items={connections.outgoing} onAction={act} /> : <section className="glass space-y-3 rounded-xl p-5">{connections.connections.length ? connections.connections.map((item) => <div key={item._id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 p-4"><PersonIdentity person={item.user} /><div className="flex shrink-0 gap-2"><button type="button" className="btn-ghost px-3" onClick={() => message(item.user._id)}><MessageCircle size={15} /> Message</button><button type="button" className="icon-button" title="Remove connection" aria-label={`Remove ${item.user?.name || "connection"}`} onClick={() => act(item._id, "remove")}><UserMinus size={16} /></button></div></div>) : <EmptyState title="No connections yet" description="Send a connection request to start building your network." />}</section>}
  </div>;
};

const RequestList = ({ items, incoming, onAction }) => <section className="glass space-y-3 rounded-xl p-5">{items.length ? items.map((item) => { const person = incoming ? item.requester : item.recipient; return <div key={item._id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 p-4"><PersonIdentity person={person} /><div className="flex shrink-0 gap-2">{incoming ? <><button type="button" className="btn-primary px-3" onClick={() => onAction(item._id, "accept")}><Check size={15} /> Accept</button><button type="button" className="btn-ghost px-3" onClick={() => onAction(item._id, "reject")}><X size={15} /> Ignore</button></> : <button type="button" className="btn-ghost px-3" onClick={() => onAction(item._id, "cancel")}>Cancel</button>}</div></div>; }) : <EmptyState title={incoming ? "No received requests" : "No sent requests"} description="Connection requests will appear here." />}</section>;
