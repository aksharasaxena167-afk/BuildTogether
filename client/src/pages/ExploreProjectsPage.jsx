import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProjects } from "../features/projects/projectSlice";
import { ProjectCard } from "../components/ProjectCard";
import { LoadingSkeleton } from "../components/LoadingSkeleton";
import { PROJECT_CATEGORIES } from "../constants/projectCategories";

export const ExploreProjectsPage = () => {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((state) => state.projects);
  const [filters, setFilters] = useState({ search: "", category: "", tech: "", sort: "activity" });

  useEffect(() => {
    dispatch(fetchProjects(filters));
  }, [dispatch, filters]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="section-heading">Explore projects</h2>
        <p className="mt-1 text-sm text-slate-400">Find a project that fits your skills, interests, and energy.</p>
      </div>
      <div className="surface grid gap-2.5 rounded-xl p-3 md:grid-cols-[1fr_170px_170px_130px]">
        <label className="relative">
          <Search className="absolute left-3 top-3.5 text-slate-500" size={17} />
          <input className="input pl-10" placeholder="Search projects" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        </label>
        <label className="relative">
          <input className="input" list="project-category-options" placeholder="Category" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} />
          <datalist id="project-category-options">{PROJECT_CATEGORIES.map((category) => <option key={category} value={category} />)}</datalist>
        </label>
        <input className="input" placeholder="Tech stack" value={filters.tech} onChange={(e) => setFilters({ ...filters, tech: e.target.value })} />
        <select className="input" value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
          <option value="activity">Activity</option>
          <option value="newest">Newest</option>
        </select>
      </div>
      {loading ? <LoadingSkeleton rows={4} /> : (
        <div className="grid items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((project) => <ProjectCard key={project._id} project={project} />)}
        </div>
      )}
    </div>
  );
};
