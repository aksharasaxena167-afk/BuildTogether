import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowRight, CheckCircle2, FolderKanban, Users } from "lucide-react";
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
          <p className="text-sm font-semibold uppercase text-mint">Dashboard</p>
          <h1 className="mt-2 text-3xl font-black md:text-5xl">Good to see you, {profile?.name?.split(" ")[0] || "builder"}.</h1>
        </div>
        <Link to="/projects/new" className="btn-primary">Create project <ArrowRight size={17} /></Link>
      </div>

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
