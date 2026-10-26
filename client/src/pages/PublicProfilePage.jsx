import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, BriefcaseBusiness, Check, ExternalLink, Github, GraduationCap, Link2, Linkedin, MapPin, MessageCircle, UserRound } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { assetUrl } from "../api/axios";
import { fetchPublicProfile, updateConnectionRequest, sendConnectionRequest, followUser, unfollowUser } from "../features/users/userSlice";
import { openConversation } from "../features/direct/directSlice";
import { EmptyState } from "../components/EmptyState";
import { LoadingSkeleton } from "../components/LoadingSkeleton";
import { ProjectCard } from "../components/ProjectCard";

const safeLink = (value) => value && /^https?:\/\//i.test(value) ? value : null;
const initials = (name) => (name || "Builder").split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();

export const PublicProfilePage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.users.profile);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setProfile(await dispatch(fetchPublicProfile(id)).unwrap());
    } catch (error) {
      toast.error(error?.message || "Could not load this profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const projects = useMemo(() => {
    if (!profile) return [];
    const created = profile.createdProjects || [];
    const createdIds = new Set(created.map((project) => String(project._id)));
    return [
      ...created.map((project) => ({ project, role: "Founder" })),
      ...(profile.joinedProjects || []).filter((project) => !createdIds.has(String(project._id))).map((project) => ({ project, role: "Member" }))
    ];
  }, [profile]);

  const message = async () => {
    try {
      const conversation = await dispatch(openConversation(profile._id)).unwrap();
      navigate(`/inbox?conversation=${conversation._id}`);
    } catch (error) {
      toast.error(error?.message || "Could not open conversation");
    }
  };

  const connectionAction = async (action) => {
    setBusy(true);
    try {
      if (action === "connect") {
        await dispatch(sendConnectionRequest(profile._id)).unwrap();
      } else {
        await dispatch(updateConnectionRequest({ requestId: profile.connectionRequestId, action })).unwrap();
      }
      await load();
      toast.success(action === "connect" ? "Connection request sent" : action === "accept" ? "Connection accepted" : "Connection updated");
    } catch (error) {
      toast.error(error?.message || "Could not update connection");
    } finally {
      setBusy(false);
    }
  };

  const follow = async () => {
    setBusy(true);
    try {
      await dispatch(profile.followingByMe ? unfollowUser(profile._id) : followUser(profile._id)).unwrap();
      await load();
      toast.success(profile.followingByMe ? "Unfollowed" : "Following");
    } catch (error) {
      toast.error(error?.message || "Could not update follow status");
    } finally {
      setBusy(false);
    }
  };

  if (loading && !profile) return <LoadingSkeleton rows={5} />;
  if (!profile) return <EmptyState title="Profile unavailable" description="This builder may no longer exist." action={<Link to="/network" className="btn-primary">Back to Network</Link>} />;

  const github = safeLink(profile.github);
  const linkedin = safeLink(profile.linkedin);
  const isSelf = profile.connectionStatus === "self" || String(profile._id) === String(currentUser?._id);
  const status = profile.connectionStatus;
  const initialsText = initials(profile.name);

  return <div className="mx-auto max-w-5xl space-y-5">
    <Link to="/network" className="btn-ghost"><ArrowLeft size={16} /> Back to Network</Link>
    <section className="glass overflow-hidden rounded-2xl">
      <div className="h-32 bg-gradient-to-r from-brand/30 via-brand/10 to-mint/10" />
      <div className="px-5 pb-7 sm:px-8">
        <div className="-mt-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="avatar h-24 w-24 border-4 border-ink text-2xl">{profile.avatar ? <img src={assetUrl(profile.avatar)} alt={`${profile.name}'s profile`} className="h-full w-full object-cover" /> : initialsText}</div>
          {!isSelf && <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={follow} className="btn-ghost">{profile.followingByMe ? "Following" : "Follow"}</button>
            {status === "none" && <button type="button" disabled={busy} onClick={() => connectionAction("connect")} className="btn-primary"><Link2 size={16} /> Connect</button>}
            {status === "pending_outgoing" && <button type="button" disabled={busy} onClick={() => connectionAction("cancel")} className="btn-ghost"><Link2 size={16} /> Pending · Cancel</button>}
            {status === "pending_incoming" && <button type="button" disabled={busy} onClick={() => connectionAction("accept")} className="btn-primary"><Check size={16} /> Accept request</button>}
            {status === "connected" && <span className="btn-ghost cursor-default"><Check size={16} /> Connected</span>}
            <button type="button" onClick={message} className="btn-ghost"><MessageCircle size={16} /> Message</button>
          </div>}
        </div>
        <div className="mt-5">
          <h1 className="text-3xl font-black">{profile.name}</h1>
          <p className="mt-2 text-lg text-slate-300">{profile.headline || "Builder on BuildTogether"}</p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-400">
            {(profile.college || profile.company) && <span className="inline-flex items-center gap-1.5">{profile.company ? <BriefcaseBusiness size={15} /> : <GraduationCap size={15} />}{[profile.company, profile.college].filter(Boolean).join(" · ")}</span>}
            {profile.location && <span className="inline-flex items-center gap-1.5"><MapPin size={15} />{profile.location}</span>}
            {!profile.college && !profile.company && !profile.location && <span>Profile details not added yet</span>}
          </div>
          {(github || linkedin) && <div className="mt-4 flex flex-wrap gap-4 text-sm">{github && <a href={github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-brand"><Github size={16} /> GitHub <ExternalLink size={12} /></a>}{linkedin && <a href={linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-brand"><Linkedin size={16} /> LinkedIn <ExternalLink size={12} /></a>}</div>}
        </div>
      </div>
    </section>

    <section className="glass rounded-2xl p-5 sm:p-7"><h2 className="flex items-center gap-2 text-xl font-bold"><UserRound size={18} className="text-mint" /> About</h2><p className="mt-4 whitespace-pre-wrap leading-7 text-slate-300">{profile.bio || "This builder hasn't added an About section yet."}</p></section>
    <section className="glass rounded-2xl p-5 sm:p-7"><h2 className="text-xl font-bold">Skills</h2><div className="mt-4 flex flex-wrap gap-2">{profile.skills?.length ? profile.skills.map((skill) => <span key={skill} className="rounded-full bg-brand/15 px-3 py-1.5 text-sm text-brand">{skill}</span>) : <span className="text-sm text-slate-400">No skills added yet.</span>}</div></section>
    <section className="glass rounded-2xl p-5 sm:p-7"><h2 className="text-xl font-bold">Projects</h2>{projects.length ? <div className="mt-5 grid gap-4 md:grid-cols-2">{projects.map(({ project, role }) => <ProjectCard key={`${role}-${project._id}`} project={project} role={role} />)}</div> : <div className="mt-4"><EmptyState title="No public projects yet" description="Projects this builder creates or joins will appear here." /></div>}</section>
  </div>;
};
