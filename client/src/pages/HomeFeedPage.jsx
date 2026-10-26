import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Image, MessageCircle, PenLine, Users } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { fetchRecommendations } from "../features/projects/projectSlice";
import { fetchProfile } from "../features/users/userSlice";
import { ProjectCard } from "../components/ProjectCard";
import { LoadingSkeleton } from "../components/LoadingSkeleton";
import { EmptyState } from "../components/EmptyState";

export const HomeFeedPage = () => {
  const dispatch = useDispatch();
  const [filter, setFilter] = useState("forYou");
  const profile = useSelector((state) => state.users.profile);
  const { recommendations, loading, error } = useSelector((state) => state.projects);
  useEffect(() => { dispatch(fetchProfile()); dispatch(fetchRecommendations()); }, [dispatch]);
  const firstName = profile?.name?.split(" ")[0] || "builder";
  return <div className="mx-auto max-w-6xl space-y-6">
    <div><p className="eyebrow">Home / community</p><h1 className="mt-2 text-3xl font-black md:text-5xl">Good to see you, {firstName}.</h1><p className="mt-2 text-slate-400">Discover real opportunities from the BuildTogether community.</p></div>
    <div className="glass rounded-2xl p-5"><div className="flex items-center gap-3"><div className="avatar">{firstName.slice(0, 1).toUpperCase()}</div><Link to="/create" className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-400 hover:border-brand/50">What are you building?</Link><Link to="/create" className="btn-primary"><PenLine size={16} /><span className="hidden sm:inline">Create</span></Link></div><div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4 text-xs text-slate-400"><Link to="/create" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-white/5"><Image size={15} /> Project announcement</Link><Link to="/create" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-white/5"><MessageCircle size={15} /> Progress update</Link><Link to="/create" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-white/5"><Users size={15} /> Collaboration request</Link></div></div>
    <div className="flex gap-2 border-b border-white/10"><button onClick={() => setFilter("forYou")} className={`border-b-2 px-4 py-3 text-sm font-semibold ${filter === "forYou" ? "border-brand text-white" : "border-transparent text-slate-500"}`}>For You</button><button onClick={() => setFilter("following")} className={`border-b-2 px-4 py-3 text-sm font-semibold ${filter === "following" ? "border-brand text-white" : "border-transparent text-slate-500"}`}>Following</button></div>
    {filter === "following" ? <EmptyState title="Following feed isn’t available yet" description="BuildTogether does not have following relationships or a social post feed yet, so this view is intentionally empty rather than fabricated." action={<Link to="/network" className="btn-primary">Meet builders</Link>} /> : <section><div className="mb-4 flex items-center justify-between"><div><h2 className="text-xl font-bold">Project opportunities for you</h2><p className="mt-1 text-sm text-slate-400">Recruiting and active projects matched from real backend data.</p></div><Link to="/explore" className="text-sm font-semibold text-slate-300 hover:text-white">Explore all</Link></div>{loading ? <LoadingSkeleton rows={3} /> : error ? <EmptyState title="Couldn’t load your feed" description={error} action={<button className="btn-primary" onClick={() => dispatch(fetchRecommendations())}>Try again</button>} /> : recommendations.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{recommendations.map((project) => <ProjectCard key={project._id} project={project} />)}</div> : <EmptyState title="No opportunities yet" description="There are no new project recommendations for your profile right now. Explore all projects or update your skills to improve matching." action={<Link to="/explore" className="btn-primary">Explore projects</Link>} />}</section>}
  </div>;
};
