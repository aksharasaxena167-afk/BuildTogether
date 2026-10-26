import { useEffect, useState } from "react";
import { ArrowLeft, MessageCircle, Send } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { assetUrl } from "../api/axios";
import { fetchConversations, fetchDirectMessages, markDirectRead, sendDirectMessage } from "../features/direct/directSlice";
import { EmptyState } from "../components/EmptyState";

const formatTime = (value) => value ? new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "";
const initials = (name) => (name || "Builder").split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();

const Avatar = ({ user, size = "h-10 w-10" }) => <div className={`avatar overflow-hidden ${size}`}>{user?.avatar ? <img src={assetUrl(user.avatar)} alt="" className="h-full w-full object-cover" /> : initials(user?.name)}</div>;

export const InboxPageImproved = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { conversations, messages, loading, error } = useSelector((state) => state.direct);
  const [selectedId, setSelectedId] = useState(searchParams.get("conversation"));
  const [draft, setDraft] = useState("");
  useEffect(() => { dispatch(fetchConversations()); }, [dispatch]);
  useEffect(() => { const requested = searchParams.get("conversation"); if (requested && conversations.some((conversation) => conversation._id === requested)) setSelectedId(requested); }, [conversations, searchParams]);
  const selected = conversations.find((conversation) => conversation._id === selectedId);
  useEffect(() => { if (selectedId && selected) { dispatch(fetchDirectMessages(selectedId)); dispatch(markDirectRead(selectedId)); } }, [dispatch, selectedId, Boolean(selected)]);
  const list = messages[selectedId] || [];
  const choose = (id) => setSelectedId(id);
  const send = async (event) => { event.preventDefault(); if (!draft.trim() || !selectedId) return; const content = draft.trim(); setDraft(""); await dispatch(sendDirectMessage({ conversationId: selectedId, content })).unwrap(); };
  return <div className="mx-auto max-w-6xl space-y-5"><div><p className="eyebrow">Inbox</p><h1 className="page-title">Private messages.</h1><p className="mt-2 text-slate-400">Direct conversations are private, persistent, and independent of project workspaces.</p></div><div className="glass grid min-h-[560px] overflow-hidden rounded-2xl md:grid-cols-[300px_1fr]">
    <aside className={`${selectedId ? "hidden md:block" : "block"} border-r border-white/10`}><div className="flex items-center justify-between border-b border-white/10 p-4"><span className="font-semibold">Conversations</span><span className="text-xs text-slate-500">{conversations.length}</span></div><div className="divide-y divide-white/10">{conversations.length ? conversations.map((conversation) => <button key={conversation._id} type="button" className={`flex w-full items-center gap-3 p-4 text-left transition hover:bg-white/5 ${conversation._id === selectedId ? "bg-brand/10" : ""}`} onClick={() => choose(conversation._id)}><Avatar user={conversation.otherUser} /><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><p className="truncate text-sm font-semibold">{conversation.otherUser?.name || "Unknown builder"}</p>{conversation.unreadCount > 0 && <span className="rounded-full bg-mint px-1.5 text-[10px] font-bold text-ink">{conversation.unreadCount}</span>}</div><p className="truncate text-xs text-slate-500">{conversation.lastMessage || "Start a conversation"}</p><p className="mt-1 text-[10px] text-slate-600">{formatTime(conversation.lastMessageAt || conversation.updatedAt)}</p></div></button>) : <div className="p-4"><EmptyState title="No conversations" description="Open a profile or Network card to start messaging." /></div>}</div></aside>
    <section className={`${selectedId ? "block" : "hidden md:flex"} min-w-0 flex-col`}>{selected ? <><div className="flex items-center gap-3 border-b border-white/10 p-4"><button type="button" className="icon-button md:hidden" onClick={() => setSelectedId(null)} aria-label="Back to conversations"><ArrowLeft size={17} /></button><Avatar user={selected.otherUser} /><div><p className="font-semibold">{selected.otherUser?.name}</p><p className="text-xs text-slate-500">{selected.otherUser?.headline || selected.otherUser?.college || "Builder"}</p></div></div><div className="flex-1 space-y-3 overflow-y-auto p-5">{loading && !list.length ? <div className="h-20 animate-pulse rounded-lg bg-white/[0.05]" /> : list.length ? list.map((message) => { const own = message.sender?._id !== selected.otherUser?._id; return <div key={message._id} className={`flex ${own ? "justify-end" : "justify-start"}`}><div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${own ? "bg-brand text-white" : "bg-white/10 text-slate-200"}`}>{message.content}<p className="mt-1 text-[10px] opacity-60">{formatTime(message.createdAt)}</p></div></div>; }) : <EmptyState title="Start the conversation" description="Send a message to begin chatting." />}</div><form onSubmit={send} className="flex gap-2 border-t border-white/10 p-4"><input className="input" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a message…" maxLength={1500} /><button type="submit" disabled={!draft.trim()} className="btn-primary" aria-label="Send message"><Send size={17} /></button></form></> : <div className="m-auto p-8"><EmptyState title="Select a conversation" description="Choose someone from your inbox to view message history." action={<MessageCircle size={18} className="mx-auto text-brand" />} /></div>}</section>
  </div>{error && <p className="text-sm text-red-300">{error}</p>}</div>;
};
