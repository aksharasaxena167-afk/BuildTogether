import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight, Users } from "lucide-react";
import { assetUrl } from "../api/axios";

const MotionLink = motion(Link);

export const ProjectCard = ({ project, role }) => (
  <MotionLink
    to={`/projects/${project._id}`}
    whileHover={{ y: -4 }}
    className="glass flex h-full flex-col rounded-xl p-5 transition hover:border-brand/30 hover:bg-white/[0.04]"
  >
    {project.coverImage && <img src={assetUrl(project.coverImage)} alt="" className="-mx-5 -mt-5 mb-5 h-32 w-[calc(100%+2.5rem)] rounded-t-xl object-cover" />}
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-medium text-brand">{project.category}</p>
        <h3 className="card-title mt-1">{project.title}</h3>
      </div>
      <div className="flex flex-col items-end gap-1"><span className={project.status === "Recruiting" ? "status-badge" : "rounded-full border border-white/[0.1] px-2.5 py-1 text-xs text-slate-400"}>{project.status}</span>{role && <span className="meta text-mint">{role}</span>}</div>
    </div>
    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">{project.description}</p>
    <div className="mt-3 flex flex-wrap gap-2 meta"><span>{project.difficulty || "Intermediate"}</span>{project.owner?.name && <span>· {project.owner.name}</span>}</div>
    <div className="mt-4 flex flex-wrap gap-2">
      {project.techStack?.slice(0, 5).map((tech) => (
        <span key={tech} className="tag">
          {tech}
        </span>
      ))}
    </div>
    {!!project.requiredRoles?.length && <p className="mt-3 line-clamp-1 meta text-slate-400">Seeking {project.requiredRoles.slice(0, 2).join(" · ")}</p>}
    <div className="mt-auto flex items-center justify-between pt-5 meta">
      <span className="inline-flex items-center gap-2">
        <Users size={16} /> {project.members?.length || 0} members
      </span>
      <span className="inline-flex items-center gap-1 font-medium text-slate-200 hover:text-white">
        View project <ArrowUpRight size={15} />
      </span>
    </div>
  </MotionLink>
);
