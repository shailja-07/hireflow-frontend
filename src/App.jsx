
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext.jsx";
import { useAuth } from "./context/useAuth.js";

import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./layout/AppLayout";

import Profile from "./pages/Profile";

import Login from "./pages/Login";
import Jobs from "./pages/Jobs";
import Applications from "./pages/Applications";
import Interviews from "./pages/Interviews";
import AssignedApplications from "./pages/AssignedApplications";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import InterviewerDashboard from "./pages/InterviewDashboard";
import StalledAlerts from "./pages/StalledAlerts";

function DashboardHome() {
  const { user } = useAuth();

  if (user?.role === "RECRUITER") {
    return <RecruiterDashboard />;
  }

  if (user?.role === "INTERVIEWER") {
    return <InterviewerDashboard />;
  }

  return <Navigate to="/login" replace />;
}

function RecruiterOnly({ children }) {
  const { user } = useAuth();

  return user?.role === "RECRUITER"
    ? children
    : <Navigate to="/dashboard" replace />;
}

function InterviewerOnly({ children }) {
  const { user } = useAuth();

  return user?.role === "INTERVIEWER"
    ? children
    : <Navigate to="/dashboard" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route
            index
            element={<Navigate to="/dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<DashboardHome />}
          />

          <Route
            path="jobs"
            element={
              <RecruiterOnly>
                <Jobs />
              </RecruiterOnly>
            }
          />

          

          <Route
            path="applications"
            element={
              <RecruiterOnly>
                <Applications />
              </RecruiterOnly>
            }
          />

          {/* Both recruiters and interviewers can access this page. */}
          <Route
            path="interviews"
            element={<Interviews />}
          />

          <Route
            path="assigned-applications"
            element={
              <InterviewerOnly>
                <AssignedApplications />
              </InterviewerOnly>
            }
          />

          <Route
            path="alerts"
            element={
              <RecruiterOnly>
                <StalledAlerts />
              </RecruiterOnly>
            }
          />

          <Route
  path="profile"
  element={<Profile />}
/>


        </Route>
      </Route>

      <Route
        path="*"
        element={<Navigate to="/dashboard" replace />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
