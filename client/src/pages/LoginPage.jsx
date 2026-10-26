import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { login } from "../features/auth/authSlice";

export const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loading = useSelector((state) => state.auth.loading);
  const [form, setForm] = useState({ email: "", password: "" });

  const submit = async (event) => {
    event.preventDefault();
    try {
      await dispatch(login(form)).unwrap();
      toast.success("Welcome back");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.message || "Login failed");
    }
  };

  return (
    <main className="section grid min-h-[calc(100vh-10rem)] place-items-center py-12">
      <form onSubmit={submit} className="glass w-full max-w-md rounded-2xl p-6">
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-400">Continue building with your team.</p>
        <div className="mt-6 space-y-4">
          <input className="input" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <div className="text-right"><Link to="/forgot-password" className="text-sm text-violet-200 hover:text-white">Forgot password?</Link></div>
        </div>
        <button className="btn-primary mt-6 w-full" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
        <p className="mt-5 text-center text-sm text-slate-400">New here? <Link to="/register" className="text-white">Create an account</Link></p>
      </form>
    </main>
  );
};
