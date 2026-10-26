import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const getDestination = (pathname) => {
  if (pathname === "/projects/new") return { fallback: "/explore", label: "Back to Projects" };
  if (/^\/projects\/[^/]+\/workspace$/.test(pathname)) {
    return { fallback: pathname.replace(/\/workspace$/, ""), label: "Back to Project" };
  }
  if (/^\/projects\/[^/]+$/.test(pathname)) return { fallback: "/explore", label: "Back to Projects" };
  if (pathname.startsWith("/profile/")) return { fallback: "/network", label: "Back to Network" };
  if (pathname === "/my-projects") return { fallback: "/dashboard", label: "Back to Home" };
  if (pathname === "/create") return { fallback: "/dashboard", label: "Back to Home" };
  if (pathname === "/explore") return { fallback: "/dashboard", label: "Back to Home" };
  if (pathname === "/profile") return { fallback: "/dashboard", label: "Back to Home" };
  if (pathname === "/settings") return { fallback: "/profile", label: "Back to Profile" };
  if (pathname === "/inbox") return { fallback: "/dashboard", label: "Back to Home" };
  if (pathname === "/notifications") return { fallback: "/dashboard", label: "Back to Home" };
  if (pathname === "/network") return { fallback: "/dashboard", label: "Back to Home" };
  return { fallback: "/dashboard", label: "Back" };
};

export const InAppBackButton = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  if (pathname === "/dashboard") return null;

  const { fallback, label } = getDestination(pathname);
  const goBack = () => {
    const historyIndex = window.history.state?.idx;
    const referrerIsInApp = document.referrer.startsWith(window.location.origin);
    if ((typeof historyIndex === "number" && historyIndex > 0) || referrerIsInApp) navigate(-1);
    else navigate(fallback);
  };

  return <button type="button" onClick={goBack} className="btn-ghost mb-5 self-start" aria-label={label}>
    <ArrowLeft size={16} /> {label}
  </button>;
};
