import { useState } from "react";
import { Outlet, Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "../components/Logo";

export const PublicLayout = () => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return <div className="min-h-screen">
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink/80 backdrop-blur-xl">
      <div className="section flex h-20 items-center justify-between">
      <Link to="/"><Logo /></Link>
      <nav className="hidden items-center gap-7 text-sm text-slate-300 md:flex">
        <a href="/#features" className="hover:text-white">How it works</a>
        <NavLink to="/explore" className="hover:text-white">Explore</NavLink>
        <NavLink to="/login" className="hover:text-white">Login</NavLink>
        <Link to="/register" className="btn-primary">Start building</Link>
      </nav>
      <button className="rounded-lg p-2 text-slate-200 md:hidden" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && <nav className="section grid gap-2 border-t border-white/10 py-4 text-sm md:hidden"><a href="/#features" onClick={close} className="rounded-lg px-3 py-3 text-slate-300 hover:bg-white/5">How it works</a><Link to="/explore" onClick={close} className="rounded-lg px-3 py-3 text-slate-300 hover:bg-white/5">Explore</Link><Link to="/login" onClick={close} className="rounded-lg px-3 py-3 text-slate-300 hover:bg-white/5">Login</Link><Link to="/register" onClick={close} className="btn-primary">Start building</Link></nav>}
    </header>
    <div className="pt-20"><Outlet /></div>
    <footer className="border-t border-white/10 py-12"><div className="section flex flex-col justify-between gap-8 sm:flex-row"><div><Logo /><p className="mt-4 max-w-xs text-sm leading-6 text-slate-500">Find the people, projects, and momentum to build something meaningful together.</p></div><div className="flex gap-8 text-sm text-slate-400"><div className="grid gap-3"><span className="font-semibold text-slate-200">Product</span><Link to="/explore">Explore projects</Link><Link to="/register">Create account</Link></div><div className="grid gap-3"><span className="font-semibold text-slate-200">Account</span><Link to="/login">Sign in</Link><Link to="/register">Join BuildTogether</Link></div></div></div></footer>
  </div>;
};
