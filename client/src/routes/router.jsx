import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "../layouts/AppLayout";
import { PublicLayout } from "../layouts/PublicLayout";
import { CreateProjectPage } from "../pages/CreateProjectPage";
import { DashboardPage } from "../pages/DashboardPage";
import { ExploreProjectsPage } from "../pages/ExploreProjectsPage";
import { LandingPage } from "../pages/LandingPage";
import { LoginPage } from "../pages/LoginPage";
import { ProfilePage } from "../pages/ProfilePage";
import { ProjectDetailsPage } from "../pages/ProjectDetailsPage";
import { RegisterPage } from "../pages/RegisterPage";
import { TeamWorkspacePage } from "../pages/TeamWorkspacePage";
import { ProtectedRoute } from "./ProtectedRoute";

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> }
    ]
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: "/dashboard", element: <DashboardPage /> },
          { path: "/explore", element: <ExploreProjectsPage /> },
          { path: "/projects/new", element: <CreateProjectPage /> },
          { path: "/projects/:id", element: <ProjectDetailsPage /> },
          { path: "/projects/:id/workspace", element: <TeamWorkspacePage /> },
          { path: "/profile", element: <ProfilePage /> }
        ]
      }
    ]
  }
]);
