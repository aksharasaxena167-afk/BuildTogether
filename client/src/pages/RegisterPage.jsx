import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { register } from "../features/auth/authSlice";

export const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loading = useSelector((state) => state.auth.loading);
  const [form, setForm] = useState({ name: "", email: "", password: "", skills: "" });

  const submit = async (event) => {
    event.preventDefault();
    try {
      await dispatch(register({ ...form, skills: form.skills.split(",").map((skill) => skill.trim()).filter(Boolean) })).unwrap();
      toast.success("Workspace created");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.message || "Registration failed");
    }
  };

  return (
    <main className="section grid min-h-[calc(100vh-10rem)] place-items-center py-12">
      <form onSubmit={submit} className="glass w-full max-w-lg rounded-2xl p-6">
        <h1 className="text-3xl font-bold">Create your builder profile</h1>
        <p className="mt-2 text-sm text-slate-400">Skills power project and teammate recommendations.</p>
        <div className="mt-6 grid gap-4">
          <input className="input" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <input className="input" placeholder="Skills, comma separated" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
        </div>
        <button className="btn-primary mt-6 w-full" disabled={loading}>{loading ? "Creating..." : "Create account"}</button>
        <p className="mt-5 text-center text-sm text-slate-400">Already registered? <Link to="/login" className="text-white">Sign in</Link></p>
      </form>
    </main>
  );
};
