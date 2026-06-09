import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProjects } from "../features/projects/projectSlice";
import { ProjectCard } from "../components/ProjectCard";
import { LoadingSkeleton } from "../components/LoadingSkeleton";

export const ExploreProjectsPage = () => {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((state) => state.projects);
  const [filters, setFilters] = useState({ search: "", category: "", tech: "", sort: "activity" });

  useEffect(() => {
    dispatch(fetchProjects(filters));
  }, [dispatch, filters]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase text-mint">Explore</p>
        <h1 className="mt-2 text-4xl font-black">Find projects worth joining</h1>
      </div>
      <div className="glass grid gap-3 rounded-xl p-4 md:grid-cols-[1fr_180px_180px_150px]">
        <label className="relative">
          <Search className="absolute left-3 top-3.5 text-slate-500" size={17} />
          <input className="input pl-10" placeholder="Search projects" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        </label>
        <input className="input" placeholder="Category" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} />
        <input className="input" placeholder="Tech stack" value={filters.tech} onChange={(e) => setFilters({ ...filters, tech: e.target.value })} />
        <select className="input" value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
          <option value="activity">Activity</option>
          <option value="newest">Newest</option>
        </select>
      </div>
      {loading ? <LoadingSkeleton rows={4} /> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((project) => <ProjectCard key={project._id} project={project} />)}
        </div>
      )}
    </div>
  );
};
