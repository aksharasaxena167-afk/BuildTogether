import { Outlet, Link, NavLink } from "react-router-dom";
import { Logo } from "../components/Logo";

export const PublicLayout = () => (
  <div className="min-h-screen">
    <header className="section flex h-20 items-center justify-between">
      <Link to="/"><Logo /></Link>
      <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
        <NavLink to="/explore" className="hover:text-white">Explore</NavLink>
        <NavLink to="/login" className="hover:text-white">Login</NavLink>
        <Link to="/register" className="btn-primary">Start building</Link>
      </nav>
    </header>
    <Outlet />
    <footer className="section py-10 text-sm text-slate-500">BuildTogether ships teams from idea to demo.</footer>
  </div>
);
