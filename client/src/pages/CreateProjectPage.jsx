import { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { createProject } from "../features/projects/projectSlice";
import { PROJECT_CATEGORIES } from "../constants/projectCategories";
import { ThemedDropdown } from "../components/ThemedDropdown";
import { api } from "../api/axios";
import { Image, X } from "lucide-react";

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
  const [coverFile, setCoverFile] = useState(null);
  const coverPreview = useMemo(() => coverFile ? URL.createObjectURL(coverFile) : "", [coverFile]);
  useEffect(() => () => { if (coverPreview) URL.revokeObjectURL(coverPreview); }, [coverPreview]);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    if (!form.category) {
      toast.error("Select a project category");
      return;
    }
    try {
      let coverImage = "";
      if (coverFile) {
        const body = new FormData();
        body.append("cover", coverFile);
        const { data } = await api.post("/projects/upload-cover", body);
        coverImage = data.coverImage;
      }
      const project = await dispatch(createProject({
        ...form,
        coverImage,
        techStack: form.techStack.split(",").map((item) => item.trim()).filter(Boolean),
        requiredRoles: form.requiredRoles.split(",").map((item) => item.trim()).filter(Boolean)
      })).unwrap();
      toast.success("Project created");
      navigate(`/projects/${project._id}`);
    } catch (error) {
      toast.error(error.message || "Could not create project");
    }
  };

  const chooseCover = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 8 * 1024 * 1024) return toast.error("Choose a JPG, PNG, or WebP cover under 8 MB");
    setCoverFile(file);
    event.target.value = "";
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="eyebrow">New project</p>
        <h1 className="page-title mt-2">Create a team-ready brief</h1>
      </div>
      <div className="glass grid gap-4 rounded-xl p-5">
        <div className="rounded-xl border border-dashed border-white/15 p-4"><div className="flex items-center justify-between gap-3"><div><p className="font-semibold">Project cover image <span className="text-slate-500">(optional)</span></p><p className="mt-1 text-xs text-slate-500">JPG, PNG, or WebP up to 8 MB</p></div><label className="btn-ghost cursor-pointer"><Image size={16} />{coverFile ? "Replace" : "Choose image"}<input type="file" className="hidden" accept="image/jpeg,image/png,image/webp" onChange={chooseCover} /></label></div>{coverPreview && <div className="relative mt-4"><img src={coverPreview} alt="Project cover preview" className="h-40 w-full rounded-lg object-cover" /><button type="button" className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-ink/80" onClick={() => setCoverFile(null)} aria-label="Remove cover image"><X size={16} /></button></div>}</div>
        <input className="input" placeholder="Project title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea className="input min-h-36" placeholder="Describe the problem, product, and current stage" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <div className="grid gap-4 md:grid-cols-2">
          <ThemedDropdown label="Project category" placeholder="Select a category" value={form.category} options={PROJECT_CATEGORIES.map((category) => ({ value: category, label: category }))} onChange={(category) => setForm({ ...form, category })} />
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
