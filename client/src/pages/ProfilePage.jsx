import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { fetchProfile, updateProfile } from "../features/users/userSlice";

export const ProfilePage = () => {
  const dispatch = useDispatch();
  const profile = useSelector((state) => state.users.profile);
  const [form, setForm] = useState({ name: "", bio: "", skills: "", github: "", linkedin: "", avatar: "" });

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || "",
        bio: profile.bio || "",
        skills: profile.skills?.join(", ") || "",
        github: profile.github || "",
        linkedin: profile.linkedin || "",
        avatar: profile.avatar || ""
      });
    }
  }, [profile]);

  const submit = async (event) => {
    event.preventDefault();
    await dispatch(updateProfile({ ...form, skills: form.skills.split(",").map((skill) => skill.trim()).filter(Boolean) })).unwrap();
    toast.success("Profile updated");
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase text-mint">Profile</p>
        <h1 className="mt-2 text-4xl font-black">Your public builder signal</h1>
      </div>
      <div className="glass grid gap-4 rounded-xl p-5">
        <input className="input" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="input" placeholder="Avatar URL" value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} />
        <textarea className="input min-h-28" placeholder="Bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        <input className="input" placeholder="Skills" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
        <div className="grid gap-4 md:grid-cols-2">
          <input className="input" placeholder="GitHub" value={form.github} onChange={(e) => setForm({ ...form, github: e.target.value })} />
          <input className="input" placeholder="LinkedIn" value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} />
        </div>
        <button className="btn-primary">Save profile</button>
      </div>
    </form>
  );
};
