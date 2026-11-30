
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  AlertTriangle,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Users,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import api from "../services/api";

const STAGE_COLORS = [
  "#64748b",
  "#2563eb",
  "#7c3aed",
  "#d97706",
  "#16a34a",
  "#dc2626",
];

function MetricCard({
  title,
  value,
  icon: Icon,
  tone,
  link,
  linkText,
}) {
  return (
    <div className="hf-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-secondary-text">{title}</p>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {value ?? 0}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${tone}`}>
          <Icon size={21} />
        </div>
      </div>

      {link && (
        <Link
          to={link}
          className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          {linkText || "View details"}
          <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
    <section className="hf-card p-5">
      <h2 className="font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 text-xs text-secondary-text">{subtitle}</p>
      <div className="mt-5 h-[280px]">{children}</div>
    </section>
  );
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function RecruiterDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [alertCount, setAlertCount] = useState(0);
  const [interviews, setInterviews] = useState([]);
  const [currentTime, setCurrentTime] = useState(() => Date.now());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        dashboardResult,
        alertsResult,
        interviewsResult,
      ] = await Promise.allSettled([
        api.get("/dashboard"),
        api.get("/alerts/count"),
        api.get("/interviews"),
      ]);

      if (dashboardResult.status === "rejected") {
        throw dashboardResult.reason;
      }

      setDashboard(dashboardResult.value.data.data);

      setAlertCount(
        alertsResult.status === "fulfilled"
          ? alertsResult.value.data.data.count || 0
          : 0
      );

      setInterviews(
        interviewsResult.status === "fulfilled"
          ? interviewsResult.value.data.data.interviews || []
          : []
      );

      setCurrentTime(Date.now());
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load recruiter dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center text-sm text-secondary-text">
        Loading recruiter dashboard...
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        <p>{error}</p>

        <button
          type="button"
          onClick={loadDashboard}
          className="mt-3 inline-flex items-center gap-2 font-semibold"
        >
          <RefreshCw size={15} />
          Retry
        </button>
      </div>
    );
  }

  const metrics = dashboard?.metrics || {};
  const charts = dashboard?.charts || {};

  const upcomingInterviews = interviews
    .filter(
      (item) =>
        item.status === "SCHEDULED" &&
        new Date(item.scheduled_at).getTime() >= currentTime
    )
    .slice(0, 6);

  return (
    <div className="space-y-7">
      <section className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-secondary-text">
            Welcome to your workspace
          </p>

          <h2 className="mt-1 text-2xl font-bold text-slate-900">
            Recruiter Overview
          </h2>

          <p className="mt-2 text-sm text-secondary-text">
            Track hiring activity and keep your recruitment pipeline moving.
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          className="hf-button-secondary inline-flex items-center gap-2"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      {error && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Some dashboard information could not be refreshed: {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Open Positions"
          value={metrics.open_positions}
          icon={BriefcaseBusiness}
          tone="bg-blue-50 text-blue-600"
          link="/jobs"
          linkText="Manage jobs"
        />

        <MetricCard
          title="Active Applications"
          value={metrics.active_applications}
          icon={Users}
          tone="bg-violet-50 text-violet-600"
          link="/applications"
          linkText="View applications"
        />

        <MetricCard
          title="Interviews This Week"
          value={metrics.interviews_this_week}
          icon={CalendarDays}
          tone="bg-amber-50 text-amber-600"
          link="/interviews"
          linkText="View interviews"
        />

        <MetricCard
          title="Hires This Month"
          value={metrics.hires_this_month}
          icon={CheckCircle2}
          tone="bg-emerald-50 text-emerald-600"
        />
      </section>

      <section className="hf-card flex flex-wrap items-center justify-between gap-4 border-amber-200 bg-amber-50 p-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
            <AlertTriangle size={21} />
          </div>

          <div>
            <p className="font-semibold text-slate-900">
              Stalled applications
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              Applications remaining in the same stage for more than 10 days.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-2xl font-bold text-amber-800">
            {alertCount}
          </span>

          <Link
            to="/alerts"
            className="rounded-lg bg-amber-700 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-800"
          >
            Review alerts
          </Link>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <ChartCard
          title="Applications by job"
          subtitle="Application volume across active job openings"
        >
          {charts.applicationsByJob?.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={charts.applicationsByJob.slice(0, 8)}
                margin={{ top: 8, right: 12, left: 0, bottom: 35 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="job_title"
                  angle={-25}
                  textAnchor="end"
                  interval={0}
                  height={65}
                  tick={{ fontSize: 10 }}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar
                  dataKey="application_count"
                  name="Applications"
                  fill="#2563eb"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-secondary-text">
              No job application data yet.
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Applications by stage"
          subtitle="Current recruitment pipeline distribution"
        >
          {charts.applicationsByStage?.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.applicationsByStage}
                  dataKey="application_count"
                  nameKey="stage"
                  cx="50%"
                  cy="48%"
                  outerRadius={95}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {charts.applicationsByStage.map((item, index) => (
                    <Cell
                      key={item.stage}
                      fill={STAGE_COLORS[index % STAGE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-secondary-text">
              No application stage data yet.
            </div>
          )}
        </ChartCard>

        <div className="xl:col-span-2">
          <ChartCard
            title="Weekly applications"
            subtitle="New applications received over the last 12 weeks"
          >
            {charts.weeklyApplications?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={charts.weeklyApplications}
                  margin={{ top: 8, right: 15, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="application_count"
                    name="Applications"
                    stroke="#2563eb"
                    strokeWidth={3}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-secondary-text">
                No weekly application data yet.
              </div>
            )}
          </ChartCard>
        </div>
      </section>

      <section className="hf-card overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-border p-5">
          <div>
            <h3 className="font-semibold text-slate-900">
              Upcoming interviews
            </h3>
            <p className="mt-1 text-xs text-secondary-text">
              Next scheduled interviews across your team
            </p>
          </div>

          <Link
            to="/interviews"
            className="text-xs font-semibold text-primary hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {upcomingInterviews.map((interview) => (
            <div
              key={interview.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
            >
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {interview.candidate_name}
                </p>

                <p className="mt-1 text-xs text-secondary-text">
                  {interview.job_title} · {interview.interviewer_name}
                </p>
              </div>

              <p className="text-xs text-slate-600">
                {formatDate(interview.scheduled_at)}
              </p>
            </div>
          ))}

          {upcomingInterviews.length === 0 && (
            <p className="px-5 py-10 text-center text-sm text-secondary-text">
              No upcoming interviews scheduled.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
