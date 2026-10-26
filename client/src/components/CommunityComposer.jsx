import { useEffect, useMemo, useState } from "react";
import { Image, Send, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { assetUrl } from "../api/axios";
import { createCommunityPost } from "../features/community/communitySlice";
import { fetchProfile } from "../features/users/userSlice";
import { ThemedDropdown } from "./ThemedDropdown";

export const POST_TYPES = [
  ["project_announcement", "Project announcement"],
  ["progress_update", "Progress update"],
  ["collaboration_request", "Collaboration request"],
  ["question", "Ask a question"]
];

export const CommunityComposer = ({ initialType = "project_announcement", onPublished }) => {
  const dispatch = useDispatch();
  const profile = useSelector((state) => state.users.profile);
  const projectItems = useSelector((state) => state.projects.items);
  const [type, setType] = useState(initialType);
  const [content, setContent] = useState("");
  const [projectId, setProjectId] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [images, setImages] = useState([]);
  const previews = useMemo(() => images.map((image) => URL.createObjectURL(image)), [images]);
  useEffect(() => () => previews.forEach((preview) => URL.revokeObjectURL(preview)), [previews]);

  useEffect(() => { if (!profile) dispatch(fetchProfile()); }, [dispatch, profile]);
  useEffect(() => { setType(initialType); }, [initialType]);
  const projects = useMemo(() => {
    const values = [...(profile?.createdProjects || []), ...(profile?.joinedProjects || []), ...projectItems];
    return [...new Map(values.filter(Boolean).map((project) => [String(project._id), project])).values()];
  }, [profile, projectItems]);
  const activeLabel = POST_TYPES.find(([value]) => value === type)?.[1] || "Community update";

  const publish = async (event) => {
    event.preventDefault();
    if (!content.trim()) return toast.error("Write something before publishing");
    setPublishing(true);
    try {
      const payload = new FormData();
      payload.append("type", type);
      payload.append("content", content.trim());
      if (projectId) payload.append("projectId", projectId);
      images.forEach((image) => payload.append("images", image));
      await dispatch(createCommunityPost(payload)).unwrap();
      setContent("");
      setProjectId("");
      setImages([]);
      toast.success("Published to the community");
      onPublished?.();
    } catch (error) {
      toast.error(error?.message || "Could not publish post");
    } finally {
      setPublishing(false);
    }
  };

  const chooseImages = (event) => {
    const selected = [...(event.target.files || [])];
    if (selected.length > 4 || selected.some((file) => file.size > 5 * 1024 * 1024) || selected.reduce((total, file) => total + file.size, 0) > 20 * 1024 * 1024) return toast.error("Choose up to 4 JPG, PNG, or WebP images under 5 MB each");
    if (selected.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type))) return toast.error("Only JPG, PNG, and WebP images are supported");
    setImages(selected);
    event.target.value = "";
  };

  return <form onSubmit={publish} className="glass rounded-2xl p-5">
    <div className="flex items-start gap-3"><div className="avatar h-11 w-11 shrink-0 overflow-hidden">{profile?.avatar ? <img src={assetUrl(profile.avatar)} alt="" className="h-full w-full object-cover" /> : (profile?.name || "B").slice(0, 1).toUpperCase()}</div><div className="min-w-0 flex-1"><p className="font-semibold">{profile?.name || "Your profile"}</p><p className="text-xs text-slate-500">Share an update with the BuildTogether community</p></div></div>
    <div className="mt-4 grid gap-3 sm:grid-cols-[220px_1fr]">
      <ThemedDropdown label="Post type" value={type} options={POST_TYPES.map(([value, label]) => ({ value, label }))} onChange={setType} />
      <ThemedDropdown label="Project association" placeholder="No project association" value={projectId} options={[{ value: "", label: "No project association" }, ...projects.map((project) => ({ value: project._id, label: project.title }))]} onChange={setProjectId} />
    </div>
    <label className="mt-3 block"><span className="sr-only">{activeLabel} content</span><textarea className="input min-h-28" maxLength={2000} required value={content} onChange={(event) => setContent(event.target.value)} placeholder={activeLabel === "Ask a question" ? "What would you like the community to help with?" : `Share a ${activeLabel.toLowerCase()}…`} /></label>
    {!!images.length && <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{images.map((image, index) => <div key={`${image.name}-${index}`} className="relative overflow-hidden rounded-lg border border-white/10"><img src={previews[index]} alt="Selected preview" className="aspect-square w-full object-cover" /><button type="button" className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-ink/80 text-white" onClick={() => setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label="Remove selected image"><X size={14} /></button></div>)}</div>}
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3"><label className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-white/5 hover:text-white"><Image size={15} /> Add images<input type="file" className="hidden" accept="image/jpeg,image/png,image/webp" multiple onChange={chooseImages} /></label><div className="flex items-center gap-3"><span className="text-xs text-slate-500">{(type === "project_announcement" || type === "collaboration_request") && !projects.length ? <Link to="/projects/new" className="text-brand hover:text-white">Create a project first</Link> : `${content.length}/2000`}</span><button type="submit" disabled={publishing || !content.trim()} className="btn-primary"><Send size={15} />{publishing ? "Publishing…" : "Publish"}</button></div></div>
  </form>;
};
