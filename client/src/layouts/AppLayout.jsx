import { Bell, FolderKanban, LogOut, Plus, User, Home, Network, Inbox, ChevronLeft, ChevronRight, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Logo } from "../components/Logo";
import { logout } from "../features/auth/authSlice";
import { useSocket } from "../hooks/useSocket";
import { fetchNotifications } from "../features/notifications/notificationSlice";
import { assetUrl } from "../api/axios";
import { InAppBackButton } from "../components/InAppBackButton";

const navItems = [
  { to: "/dashboard", label: "Home", icon: Home },
  { to: "/network", label: "Network", icon: Network },
  { to: "/create", label: "Create", icon: Plus },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/inbox", label: "Inbox", icon: Inbox }
];
const workspaceItems = [{ to: "/my-projects", label: "My Projects", icon: FolderKanban }, { to: "/profile", label: "My profile", icon: User }];

export const AppLayout = () => {
  useSocket();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const notifications = useSelector((state) => state.notifications.items);
  const profile = useSelector((state) => state.users.profile);
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const unread = notifications.filter((item) => !item.read).length;

  useEffect(() => { dispatch(fetchNotifications()); }, [dispatch]);

  const signOut = () => {
    dispatch(logout());
    navigate("/");
  };

  return (
    <div className="min-h-screen">
      <aside className={`fixed inset-y-0 left-0 z-30 hidden border-r border-white/[0.08] bg-ink/95 p-4 backdrop-blur-xl transition-[width] duration-200 lg:block ${collapsed ? "w-20" : "w-64"}`}>
        <div className="flex items-center justify-between"><Logo /><button className="icon-button" aria-label="Toggle sidebar" onClick={() => setCollapsed(!collapsed)}>{collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}</button></div>
        {!collapsed && <div className="mt-7 flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3"><div className="avatar overflow-hidden">{profile?.avatar ? <img src={assetUrl(profile.avatar)} alt="" className="h-full w-full object-cover" /> : (profile?.name || "B").slice(0, 1).toUpperCase()}</div><div className="min-w-0"><p className="truncate text-sm font-medium">{profile?.name || "Your profile"}</p><p className="truncate text-xs text-slate-500">{profile?.college || "Add your college"}</p></div></div>}
        <nav className="mt-7 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${collapsed ? "justify-center" : ""} ${
                  isActive ? "bg-brand/10 text-white" : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                }`
              }
            >
              <Icon size={18} /> {!collapsed && label}
            </NavLink>
          ))}
          {!collapsed && <p className="eyebrow mt-6 px-3">Workspace</p>}
          {workspaceItems.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} title={collapsed ? label : undefined} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${collapsed ? "justify-center" : ""} ${isActive ? "bg-brand/10 text-white" : "text-slate-400 hover:bg-white/[0.05] hover:text-white"}`}><Icon size={18} /> {!collapsed && label}</NavLink>)}
        </nav>
        <button className="btn-ghost absolute bottom-5 left-4 right-4" onClick={signOut}>
          <LogOut size={17} /> {!collapsed && "Sign out"}
        </button>
      </aside>
      {drawerOpen && <div className="fixed inset-0 z-50 bg-ink p-5 lg:hidden"><div className="flex items-center justify-between"><Logo /><button className="icon-button" aria-label="Close menu" onClick={() => setDrawerOpen(false)}>×</button></div><nav className="mt-10 space-y-2">{[...navItems, ...workspaceItems].map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} onClick={() => setDrawerOpen(false)} className="nav-item"><Icon size={18} />{label}</NavLink>)}</nav></div>}
      <main className={`transition-[padding] duration-200 ${collapsed ? "lg:pl-20" : "lg:pl-72"}`}>
        <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-ink/90 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 lg:hidden"><button className="icon-button" onClick={() => setDrawerOpen(true)} aria-label="Open menu"><Menu size={18} /></button><Logo /></div>
            <div className="hidden text-sm text-slate-400 lg:block">Collaborative workspace for serious builders</div>
            <NavLink to="/notifications" className="relative icon-button" aria-label="Notifications"><Bell size={17} />{unread > 0 && <span className="badge-dot">{unread > 9 ? "9+" : unread}</span>}</NavLink>
          </div>
        </header>
        <div className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-10">
          <InAppBackButton />
          <Outlet />
        </div>
      </main>
      <nav className="bottom-nav"><div className="bottom-nav-inner">{navItems.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => `bottom-nav-item ${isActive ? "bottom-nav-active" : ""}`}><Icon size={18} /><span>{label}</span></NavLink>)}</div></nav>
    </div>
  );
};
