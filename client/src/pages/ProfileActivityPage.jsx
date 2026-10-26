import { useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, Github, Linkedin, MapPin, Settings, Upload, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProfile, removeAvatar, uploadAvatar } from "../features/users/userSlice";
import { assetUrl } from "../api/axios";
import { EmptyState } from "../components/EmptyState";
import { LoadingSkeleton } from "../components/LoadingSkeleton";
import { ProjectCard } from "../components/ProjectCard";

const tabs = ["all", "projects", "posts"];
const labels = { all: "All activity", projects: "Projects", posts: "Posts" };

export const ProfileActivityPage = () => {
  const dispatch = useDispatch();
  const { profile, loading } = useSelector((state) => state.users);
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("all");
  useEffect(() => { dispatch(fetchProfile()); }, [dispatch]);
  const created = profile?.createdProjects || [];
  const createdIds = useMemo(() => new Set(created.map((project) => String(project._id))), [created]);
  const joined = (profile?.joinedProjects || []).filter((project) => !createdIds.has(String(project._id)));
  const projects = useMemo(() => [...created.map((project) => ({ project, role: "Founder" })), ...joined.map((project) => ({ project, role: "Member" }))].sort((a, b) => new Date(b.project.updatedAt || b.project.createdAt || 0) - new Date(a.project.updatedAt || a.project.createdAt || 0)), [created, joined]);
  if (loading && !profile) return <LoadingSkeleton rows={4} />;
  const initials = (profile?.name || "Builder").split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();
  const photo = async (file) => { if (!file) return; if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) return window.alert("Choose a JPG, PNG, or WebP image under 5 MB."); setBusy(true); try { await dispatch(uploadAvatar(file)).unwrap(); } finally { setBusy(false); } };
  const remove = async () => { setBusy(true); try { await dispatch(removeAvatar()).unwrap(); } finally { setBusy(false); } };
  return <div className="mx-auto max-w-5xl space-y-5">
    <section className="glass overflow-hidden rounded-2xl"><div className="h-28 bg-gradient-to-r from-brand/30 via-brand/10 to-mint/10" /><div className="px-5 pb-7 sm:px-8"><div className="-mt-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><div className="avatar h-24 w-24 border-4 border-ink text-2xl">{profile?.avatar ? <img src={assetUrl(profile.avatar)} alt="Profile" className="h-full w-full rounded-full object-cover" /> : initials}</div><input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { photo(e.target.files?.[0]); e.target.value = ""; }} /><div className="mt-2 flex gap-3 text-xs"><button type="button" disabled={busy} onClick={() => input.current?.click()} className="inline-flex items-center gap-1 font-semibold text-brand"><Upload size={13} />{busy ? "Saving…" : "Edit photo"}</button>{profile?.avatar && <button type="button" disabled={busy} onClick={remove} className="text-slate-400">Remove</button>}</div></div><Link to="/settings" className="btn-ghost"><Settings size={16} /> Settings</Link></div><div className="mt-5"><div className="flex flex-wrap items-center gap-2"><h1 className="text-3xl font-black">{profile?.name || "Your name"}</h1>{profile?.pronouns && <span className="text-sm text-slate-400">({profile.pronouns})</span>}</div><p className="mt-2 text-lg text-slate-300">{profile?.headline || "Add a headline to tell people what you build."}</p><p className="mt-2 text-sm text-slate-400">{profile?.college || profile?.company || "Complete your profile with a college or company."}{profile?.location && <span className="ml-3 inline-flex items-center gap-1"><MapPin size={14} />{profile.location}</span>}</p><div className="mt-3 flex flex-wrap gap-4 text-sm">{profile?.github && <a href={profile.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-slate-300"><Github size={16} /> GitHub <ExternalLink size={12} /></a>}{profile?.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-slate-300"><Linkedin size={16} /> LinkedIn <ExternalLink size={12} /></a>}</div></div></div></section>
    <section className="grid gap-4 sm:grid-cols-3"><Metric label="Followers" value={profile?.followerCount || 0} /><Metric label="Projects created" value={created.length} /><Metric label="Projects joined" value={joined.length} /></section>
    <section className="glass rounded-2xl p-5 sm:p-7"><SectionTitle title="About" /><p className="mt-4 whitespace-pre-wrap leading-7 text-slate-300">{profile?.bio || "You haven't added an About section yet."}</p></section>
    <section className="glass rounded-2xl p-5 sm:p-7"><div className="flex flex-wrap items-center justify-between gap-4"><SectionTitle title="Activity" /><div className="flex gap-1 overflow-x-auto border-b border-white/10" role="tablist" aria-label="Profile activity filters">{tabs.map((item) => <button key={item} type="button" role="tab" aria-selected={tab === item} onClick={() => setTab(item)} className={`filter-tab ${tab === item ? "filter-tab-active" : ""}`}>{labels[item]}</button>)}</div></div>
      {tab === "posts" ? <div className="mt-5"><EmptyState title="No posts yet" description="Social post and progress-update history is not available in the current API, so there is nothing to show here yet." action={<Link to="/create" className="btn-primary">Create a project</Link>} /></div> : projects.length ? <div className="mt-5 grid gap-4 md:grid-cols-2">{projects.map(({ project, role }) => <ProjectCard key={project._id} project={project} role={role} />)}</div> : <div className="mt-5"><EmptyState title={tab === "projects" ? "No projects yet" : "No activity yet"} description={tab === "projects" ? "Projects you create or join will appear here." : "Projects you create or join will appear here. Social posts will appear when the post history API is available."} action={<Link to="/explore" className="btn-primary">Explore projects</Link>} /></div>}
    </section>
    <section className="glass rounded-2xl p-5 sm:p-7"><SectionTitle title="Skills" /><div className="mt-4 flex flex-wrap gap-2">{profile?.skills?.length ? profile.skills.map((skill) => <span key={skill} className="rounded-full bg-brand/15 px-3 py-1.5 text-sm text-brand">{skill}</span>) : <span className="text-sm text-slate-400">No skills added yet.</span>}</div></section>
  </div>;
};
const Metric = ({ label, value }) => <div className="glass rounded-xl p-5"><p className="text-2xl font-black text-white">{value}</p><p className="mt-1 text-sm text-slate-400">{label}</p></div>;
const SectionTitle = ({ title }) => <h2 className="flex items-center gap-2 text-xl font-bold"><UserRound size={18} className="text-mint" />{title}</h2>;
