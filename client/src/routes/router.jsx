import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "../layouts/AppLayout";
import { PublicLayout } from "../layouts/PublicLayout";
import { CreateProjectPage } from "../pages/CreateProjectPage";
import { ExploreProjectsPage } from "../pages/ExploreProjectsPage";
import { LandingPage } from "../pages/LandingPage";
import { LoginPage } from "../pages/LoginPage";
import { SettingsWithDangerZonePage } from "../pages/SettingsWithDangerZonePage";
import { ProfileActivityPage } from "../pages/ProfileActivityPage";
import { ProjectDetailsPage } from "../pages/ProjectDetailsPage";
import { RegisterPage } from "../pages/RegisterPage";
import { ForgotPasswordPage } from "../pages/ForgotPasswordPage";
import { TeamWorkspacePage } from "../pages/TeamWorkspacePage";
import { NetworkPageMessaging } from "../pages/NetworkPageMessaging";
import { NetworkPageLinkedIn } from "../pages/NetworkPageLinkedIn";
import { PublicProfilePage } from "../pages/PublicProfilePage";
import { CreateCommunityPage } from "../pages/CreateCommunityPage";
import { NotificationsPageImproved } from "../pages/NotificationsPageImproved";
import { InboxPageImproved } from "../pages/InboxPageImproved";
import { HomeFeedCommunityPage } from "../pages/HomeFeedCommunityPage";
import { HomeHubPage } from "../pages/HomeHubPage";
import { MyProjectsPage } from "../pages/MyProjectsPage";
import { ProtectedRoute } from "./ProtectedRoute";

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/forgot-password", element: <ForgotPasswordPage /> }
    ]
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: "/dashboard", element: <HomeHubPage /> },
          { path: "/my-projects", element: <MyProjectsPage /> },
          { path: "/network", element: <NetworkPageLinkedIn /> },
          { path: "/create", element: <CreateCommunityPage /> },
          { path: "/notifications", element: <NotificationsPageImproved /> },
          { path: "/inbox", element: <InboxPageImproved /> },
          { path: "/explore", element: <ExploreProjectsPage /> },
          { path: "/projects/new", element: <CreateProjectPage /> },
          { path: "/projects/:id", element: <ProjectDetailsPage /> },
          { path: "/projects/:id/workspace", element: <TeamWorkspacePage /> },
          { path: "/profile", element: <ProfileActivityPage /> },
          { path: "/profile/:id", element: <PublicProfilePage /> },
          { path: "/settings", element: <SettingsWithDangerZonePage /> }
        ]
      }
    ]
  }
]);
