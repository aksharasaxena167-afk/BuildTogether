import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight, Users } from "lucide-react";

export const ProjectCard = ({ project }) => (
  <motion.div
    whileHover={{ y: -4 }}
    className="glass flex h-full flex-col rounded-xl p-5 transition"
  >
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-semibold uppercase text-mint">{project.category}</p>
        <h3 className="mt-2 text-xl font-bold text-white">{project.title}</h3>
      </div>
      <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">{project.status}</span>
    </div>
    <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-400">{project.description}</p>
    <div className="mt-5 flex flex-wrap gap-2">
      {project.techStack?.slice(0, 5).map((tech) => (
        <span key={tech} className="rounded-md bg-white/10 px-2.5 py-1 text-xs text-slate-200">
          {tech}
        </span>
      ))}
    </div>
    <div className="mt-auto flex items-center justify-between pt-6 text-sm text-slate-400">
      <span className="inline-flex items-center gap-2">
        <Users size={16} /> {project.members?.length || 0} members
      </span>
      <Link className="inline-flex items-center gap-1 font-semibold text-white hover:text-mint" to={`/projects/${project._id}`}>
        Open <ArrowUpRight size={16} />
      </Link>
    </div>
  </motion.div>
);
