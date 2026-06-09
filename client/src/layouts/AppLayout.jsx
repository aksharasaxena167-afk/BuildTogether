import { Bell, Compass, LayoutDashboard, LogOut, Plus, User } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Logo } from "../components/Logo";
import { logout } from "../features/auth/authSlice";
import { useSocket } from "../hooks/useSocket";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/projects/new", label: "Create", icon: Plus },
  { to: "/profile", label: "Profile", icon: User }
];

export const AppLayout = () => {
  useSocket();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const notifications = useSelector((state) => state.notifications.items);

  const signOut = () => {
    dispatch(logout());
    navigate("/");
  };

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-white/10 bg-ink/80 p-5 backdrop-blur-xl lg:block">
        <Logo />
        <nav className="mt-10 space-y-2">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition ${
                  isActive ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <button className="btn-ghost absolute bottom-5 left-5 right-5" onClick={signOut}>
          <LogOut size={17} /> Sign out
        </button>
      </aside>
      <main className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-white/10 bg-ink/70 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="lg:hidden"><Logo /></div>
            <div className="hidden text-sm text-slate-400 lg:block">Collaborative workspace for serious builders</div>
            <div className="flex items-center gap-3 rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300">
              <Bell size={16} /> {notifications.filter((item) => !item.read).length}
            </div>
          </div>
        </header>
        <div className="px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
