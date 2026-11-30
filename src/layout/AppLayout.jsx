
import { useState } from "react";

import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Activity,
  AlertTriangle,
  BriefcaseBusiness,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
} from "lucide-react";

import { useAuth } from "../context/useAuth";

const recruiterLinks = [
  {
    label: "Overview",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Jobs",
    path: "/jobs",
    icon: BriefcaseBusiness,
  },
  {
    label: "Applications",
    path: "/applications",
    icon: ClipboardList,
  },
  {
    label: "Interviews",
    path: "/interviews",
    icon: CalendarDays,
  },
  {
    label: "Stalled Alerts",
    path: "/alerts",
    icon: AlertTriangle,
  },
];

const interviewerLinks = [
  {
    label: "Overview",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Assigned Applications",
    path: "/assigned-applications",
    icon: Users,
  },
  {
    label: "My Interviews",
    path: "/interviews",
    icon: CalendarDays,
  },
];

const titles = {
  "/dashboard": "Overview",
  "/jobs": "Jobs Management",
  "/applications": "Applications",
  "/assigned-applications": "Assigned Applications",
  "/interviews": "Interview Management",
  "/alerts": "Stalled Application Alerts",
};

export default function AppLayout() {
  const { user, logout, isRecruiter } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Role-based sidebar navigation
  const links = isRecruiter
    ? recruiterLinks
    : interviewerLinks;

  // Current page title
  const pageTitle =
    titles[location.pathname] || "HireFlow";

  // Logout handler
  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-background">

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col
          bg-sidebar text-white transition-all duration-200
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
          ${collapsed ? "lg:w-[76px]" : "lg:w-[250px]"}
          w-[250px]
        `}
      >

        {/* Logo */}
        <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-5">

          <div className="flex items-center gap-3 overflow-hidden">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary">
              <BriefcaseBusiness size={21} />
            </div>

            {!collapsed && (
              <span className="whitespace-nowrap text-xl font-bold tracking-tight">
                HireFlow
              </span>
            )}

          </div>

          {/* Mobile close button */}
          <button
            type="button"
            aria-label="Close sidebar"
            className="text-slate-400 hover:text-white lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <X size={20} />
          </button>

        </div>

        {/* Workspace Navigation */}
        <div className="px-3 pt-7">

          {!collapsed && (
            <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.5px] text-slate-500">
              WORKSPACE
            </p>
          )}

          {/* Only one navigation list */}
          <nav className="space-y-1">

            {links.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) => `
                    flex items-center gap-3 rounded-lg px-3 py-3
                    text-[13px] font-medium transition-colors
                    ${
                      isActive
                        ? "bg-primary text-white shadow-lg shadow-blue-950/20"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }
                    ${collapsed ? "justify-center" : ""}
                  `}
                >

                  <Icon size={19} className="shrink-0" />

                  {!collapsed && (
                    <span className="truncate">
                      {item.label}
                    </span>
                  )}

                </NavLink>
              );
            })}

          </nav>

        </div>

        {/* Sidebar Bottom Section */}
        <div className="mt-auto border-t border-white/10 p-3">

          {/* User Information */}
          <div
            className={`mb-3 flex items-center gap-3 rounded-lg p-2 ${
              collapsed ? "justify-center" : ""
            }`}
          >

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-700 text-sm font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            {!collapsed && (
              <div className="min-w-0">

                <p className="truncate text-sm font-semibold text-white">
                  {user?.name}
                </p>

                <p className="text-xs text-slate-400">
                  {user?.role === "RECRUITER"
                    ? "Recruiter"
                    : "Interviewer"}
                </p>

              </div>
            )}

          </div>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 transition hover:bg-red-500/10 hover:text-red-300 ${
              collapsed ? "justify-center" : ""
            }`}
          >

            <LogOut size={18} />

            {!collapsed && "Logout"}

          </button>

          {/* Collapse Sidebar */}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="mt-3 hidden w-full items-center justify-center rounded-lg border border-white/10 py-2 text-slate-400 hover:bg-white/5 hover:text-white lg:flex"
          >

            {collapsed ? (
              <ChevronRight size={17} />
            ) : (
              <>
                <ChevronLeft size={17} />
                <span className="ml-2 text-xs">
                  Collapse sidebar
                </span>
              </>
            )}

          </button>

        </div>

      </aside>

      {/* Main Content */}
      <div
        className={`min-h-screen transition-all duration-200 ${
          collapsed ? "lg:ml-[76px]" : "lg:ml-[250px]"
        }`}
      >

        {/* Header */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-border bg-white/95 px-4 backdrop-blur md:px-7">

          <div className="flex items-center gap-3">

            {/* Mobile menu button */}
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={21} />
            </button>

            {/* Page Title */}
            <div>

              <p className="text-[10px] font-medium uppercase tracking-wider text-secondary-text">
                HireFlow Workspace
              </p>

              <h1 className="text-lg font-bold text-slate-900">
                {pageTitle}
              </h1>

            </div>

          </div>

          {/* Header Right */}
          <div className="flex items-center gap-3">

            <div className="hidden items-center gap-2 rounded-lg border border-border px-3 py-2 sm:flex">

              <Activity size={16} className="text-primary" />

              <span className="text-xs font-medium text-slate-600">
                {user?.role === "RECRUITER"
                  ? "Recruiter Workspace"
                  : "Interviewer Workspace"}
              </span>

            </div>

            {/* User Avatar */}
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-primary">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

          </div>

        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1600px] p-4 md:p-7">
          <Outlet />
        </main>

      </div>

    </div>
  );
}
