import { createBrowserRouter } from "react-router";
import Landing from "../pages/landing";
import Login from "../pages/login";
import Register from "../pages/register";
import DashboardHome from "../pages/dashboardhome";
import Board from "../pages/board";
import BoardHome from "../pages/boardhome";
import Profile from "../pages/profile";
import IssueDetail from "../pages/issuedetail";
import ProtectedRoute from "../pages/protectedroute";

export const router = createBrowserRouter([
  { path: "/", element: <Landing /> },
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },

  {
    path: "/dashboard",
    element: <ProtectedRoute />,
    children: [
      { index: true, element: <DashboardHome /> },
      { path: "profile", element: <Profile /> },
      { path: "project/:projectId", element: <BoardHome /> },
      { path: "board/:boardId", element: <Board /> },
      { path: "issue/:issueId", element: <IssueDetail /> },
    ]
  }
])

