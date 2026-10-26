import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowRight, CheckCircle2, FolderKanban, Users, Image, MessageCircle, PenLine } from "lucide-react";
import { fetchRecommendations } from "../features/projects/projectSlice";
import { fetchProfile, fetchTeammates } from "../features/users/userSlice";
import { fetchNotifications } from "../features/notifications/notificationSlice";
import { ProjectCard } from "../components/ProjectCard";
import { LoadingSkeleton } from "../components/LoadingSkeleton";

export const DashboardPage = () => {
  const dispatch = useDispatch();
  const { profile, teammates, loading } = useSelector((state) => state.users);
  const recommendations = useSelector((state) => state.projects.recommendations);

  useEffect(() => {
    dispatch(fetchProfile());
    dispatch(fetchRecommendations());
    dispatch(fetchTeammates());
    dispatch(fetchNotifications());
  }, [dispatch]);

  const stats = [
    ["Created", profile?.createdProjects?.length || 0, FolderKanban],
    ["Joined", profile?.joinedProjects?.length || 0, Users],
    ["Tasks done", profile?.contributionStats?.tasksCompleted || 0, CheckCircle2]
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Home / community</p>
          <h1 className="mt-2 text-3xl font-black md:text-5xl">Good to see you, {profile?.name?.split(" ")[0] || "builder"}.</h1>
        </div>
        <Link to="/projects/new" className="btn-primary">Create project <ArrowRight size={17} /></Link>
      </div>

      <div className="glass rounded-2xl p-5">
        <div className="flex items-center gap-3"><div className="avatar">{(profile?.name || "B").slice(0, 1).toUpperCase()}</div><div className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-400">What are you building?</div><Link to="/create" className="btn-primary"><PenLine size={16} /><span className="hidden sm:inline">Create</span></Link></div>
        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4 text-xs text-slate-400"><span className="inline-flex items-center gap-2 rounded-lg px-3 py-2"><Image size={15} /> Project post</span><span className="inline-flex items-center gap-2 rounded-lg px-3 py-2"><MessageCircle size={15} /> Progress update</span><Link to="/create" className="rounded-lg px-3 py-2 text-brand hover:bg-brand/10">Open composer</Link></div>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 text-sm"><span className="rounded-full bg-white/10 px-4 py-2 font-semibold text-white">For you</span><Link to="/explore" className="rounded-full px-4 py-2 text-slate-400 hover:bg-white/5">Projects</Link><Link to="/network" className="rounded-full px-4 py-2 text-slate-400 hover:bg-white/5">Following</Link></div>
      <div className="grid gap-4 md:grid-cols-3">
        {stats.map(([label, value, Icon]) => (
          <div key={label} className="glass rounded-xl p-5">
            <Icon className="text-mint" />
            <p className="mt-4 text-3xl font-black">{value}</p>
            <p className="text-sm text-slate-400">{label}</p>
          </div>
        ))}
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Suggested projects</h2>
          <Link to="/explore" className="text-sm font-semibold text-slate-300 hover:text-white">View all</Link>
        </div>
        {loading ? <LoadingSkeleton /> : (
          <div className="grid gap-4 lg:grid-cols-3">
            {recommendations.slice(0, 3).map((project) => <ProjectCard key={project._id} project={project} />)}
          </div>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-xl p-5">
          <h2 className="text-xl font-bold">Joined projects</h2>
          <div className="mt-4 space-y-3">
            {profile?.joinedProjects?.map((project) => (
              <Link key={project._id} to={`/projects/${project._id}/workspace`} className="flex items-center justify-between rounded-lg bg-white/[0.06] p-4 hover:bg-white/10">
                <span>{project.title}</span>
                <span className="text-sm text-slate-400">{project.status}</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="glass rounded-xl p-5">
          <h2 className="text-xl font-bold">Recommended teammates</h2>
          <div className="mt-4 grid gap-3">
            {teammates.slice(0, 5).map((person) => (
              <div key={person._id} className="flex items-center justify-between rounded-lg bg-white/[0.06] p-4">
                <div>
                  <p className="font-semibold">{person.name}</p>
                  <p className="text-sm text-slate-400">{person.skills?.slice(0, 3).join(", ")}</p>
                </div>
                <span className="rounded-full bg-brand/15 px-3 py-1 text-xs text-brand">{person.matchScore} match</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
