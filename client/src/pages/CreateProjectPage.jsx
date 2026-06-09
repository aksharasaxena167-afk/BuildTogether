import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { createProject } from "../features/projects/projectSlice";

const initialState = {
  title: "",
  description: "",
  category: "",
  techStack: "",
  requiredRoles: "",
  difficulty: "Intermediate",
  status: "Recruiting"
};

export const CreateProjectPage = () => {
  const [form, setForm] = useState(initialState);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    try {
      const project = await dispatch(createProject({
        ...form,
        techStack: form.techStack.split(",").map((item) => item.trim()).filter(Boolean),
        requiredRoles: form.requiredRoles.split(",").map((item) => item.trim()).filter(Boolean)
      })).unwrap();
      toast.success("Project created");
      navigate(`/projects/${project._id}`);
    } catch (error) {
      toast.error(error.message || "Could not create project");
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase text-mint">New project</p>
        <h1 className="mt-2 text-4xl font-black">Create a team-ready brief</h1>
      </div>
      <div className="glass grid gap-4 rounded-xl p-5">
        <input className="input" placeholder="Project title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea className="input min-h-36" placeholder="Describe the problem, product, and current stage" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <div className="grid gap-4 md:grid-cols-2">
          <input className="input" placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <select className="input" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </div>
        <input className="input" placeholder="Tech stack, comma separated" value={form.techStack} onChange={(e) => setForm({ ...form, techStack: e.target.value })} />
        <input className="input" placeholder="Required roles, comma separated" value={form.requiredRoles} onChange={(e) => setForm({ ...form, requiredRoles: e.target.value })} />
        <button className="btn-primary">Publish project</button>
      </div>
    </form>
  );
};
