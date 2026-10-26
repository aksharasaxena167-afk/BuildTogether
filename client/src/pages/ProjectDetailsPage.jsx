import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { applyToProject, fetchProject, reviewApplication } from "../features/projects/projectSlice";
import { assetUrl } from "../api/axios";

export const ProjectDetailsPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { current: project, applications } = useSelector((state) => state.projects);
  const user = useSelector((state) => state.auth.user);
  const [role, setRole] = useState("");

  useEffect(() => {
    dispatch(fetchProject(id));
  }, [dispatch, id]);

  if (!project) return <div className="glass rounded-xl p-6">Loading project...</div>;

  const isOwner = project.owner?._id === user?._id || project.owner === user?._id;
  const isMember = project.members?.some((member) => (member.user?._id || member.user) === user?._id);

  const apply = async () => {
    try {
      await dispatch(applyToProject({ id, payload: { role: role || project.requiredRoles?.[0] || "Contributor" } })).unwrap();
      toast.success("Application sent");
    } catch (error) {
      toast.error(error.message || "Could not apply");
    }
  };

  const decide = async (applicationId, status) => {
    await dispatch(reviewApplication({ projectId: id, applicationId, status })).unwrap();
    toast.success(`Application ${status.toLowerCase()}`);
  };

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-6">
        {project.coverImage && <img src={assetUrl(project.coverImage)} alt="" className="mb-6 h-48 w-full rounded-xl object-cover" />}
        <div className="flex flex-col justify-between gap-5 md:flex-row">
          <div>
            <p className="text-xs font-medium text-brand">{project.category}</p>
            <h1 className="page-title mt-2">{project.title}</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">{project.description}</p>
          </div>
          <div className="flex flex-col gap-3">
            {isMember && <Link to={`/projects/${project._id}/workspace`} className="btn-primary">Open workspace</Link>}
            {!isMember && (
              <div className="flex gap-2">
                <input className="input" placeholder="Role" value={role} onChange={(e) => setRole(e.target.value)} />
                <button className="btn-primary" onClick={apply}>Apply</button>
              </div>
            )}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {project.techStack?.map((tech) => <span key={tech} className="rounded-md bg-white/10 px-3 py-1 text-sm">{tech}</span>)}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="glass rounded-xl p-5">
          <h2 className="text-xl font-bold">Members</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {project.members?.map((member) => (
              <div key={member.user?._id || member.user} className="rounded-lg bg-white/[0.06] p-4">
                <p className="font-semibold">{member.user?.name || "Member"}</p>
                <p className="text-sm text-slate-400">{member.role}</p>
              </div>
            ))}
          </div>
        </section>
        <aside className="glass rounded-xl p-5">
          <h2 className="text-xl font-bold">Team needs</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {project.requiredRoles?.map((item) => <span key={item} className="rounded-md bg-mint/15 px-3 py-1 text-sm text-mint">{item}</span>)}
          </div>
        </aside>
      </div>

      {isOwner && (
        <section className="glass rounded-xl p-5">
          <h2 className="text-xl font-bold">Applicants</h2>
          <div className="mt-4 space-y-3">
            {applications.map((application) => (
              <div key={application._id} className="flex flex-col justify-between gap-3 rounded-lg bg-white/[0.06] p-4 md:flex-row md:items-center">
                <div>
                  <p className="font-semibold">{application.applicant?.name}</p>
                  <p className="text-sm text-slate-400">{application.role} · {application.status}</p>
                </div>
                {application.status === "Pending" && (
                  <div className="flex gap-2">
                    <button className="btn-primary" onClick={() => decide(application._id, "Accepted")}>Accept</button>
                    <button className="btn-ghost" onClick={() => decide(application._id, "Rejected")}>Reject</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
