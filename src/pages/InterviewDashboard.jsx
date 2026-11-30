
import { useEffect, useState } from "react";

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Users,
} from "lucide-react";

import api from "../services/api";

function MetricCard({ title, value, icon: Icon, color }) {
  return (
    <div className="hf-card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-secondary-text">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-bold text-slate-900">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function formatDateTime(value) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function InterviewerDashboard() {
  const [applications, setApplications] = useState([]);
  const [totalApplications, setTotalApplications] = useState(0);
  const [interviews, setInterviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setLoading(true);
      setError("");

      try {
        const [applicationsResponse, interviewsResponse] =
          await Promise.all([
            api.get("/applications", {
              params: {
                page: 1,
                limit: 100,
                sortBy: "appliedAt",
                order: "desc",
              },
            }),

            api.get("/interviews"),
          ]);

        if (!active) return;

        const applicationData =
          applicationsResponse.data?.data;

        setApplications(
          applicationData?.applications ?? []
        );

        setTotalApplications(
          applicationData?.total ?? 0
        );

        setInterviews(
          interviewsResponse.data?.data?.interviews ?? []
        );
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load interviewer dashboard."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center text-sm text-secondary-text">
        Loading interviewer workspace...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const now = new Date();

  const scheduled = interviews.filter(
    (item) =>
      item.status === "SCHEDULED" &&
      new Date(item.scheduled_at) >= now
  );

  const completed = interviews.filter(
    (item) => item.status === "COMPLETED"
  );

  const today = now.toDateString();

  const todayInterviews = scheduled.filter(
    (item) =>
      new Date(item.scheduled_at).toDateString() === today
  );

  return (
    <div className="space-y-7">

      <section>
        <p className="text-sm text-secondary-text">
          Welcome to your workspace
        </p>

        <h2 className="mt-1 text-2xl font-bold text-slate-900">
          Interviewer Overview
        </h2>

        <p className="mt-2 text-sm text-secondary-text">
          Review your assigned candidates and manage upcoming interviews.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <MetricCard
          title="Assigned Applications"
          value={totalApplications}
          icon={Users}
          color="bg-blue-50 text-blue-600"
        />

        <MetricCard
          title="Upcoming Interviews"
          value={scheduled.length}
          icon={CalendarDays}
          color="bg-violet-50 text-violet-600"
        />

        <MetricCard
          title="Completed Interviews"
          value={completed.length}
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-600"
        />

        <MetricCard
          title="Today's Interviews"
          value={todayInterviews.length}
          icon={Clock3}
          color="bg-amber-50 text-amber-600"
        />
      </section>

      <section className="hf-card overflow-hidden">

        <div className="border-b border-border p-5">
          <h3 className="font-semibold text-slate-900">
            Upcoming Interviews
          </h3>

          <p className="mt-1 text-xs text-secondary-text">
            Your scheduled interview calendar
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-50 text-xs text-secondary-text">
              <tr>
                <th className="px-5 py-3 font-medium">Candidate</th>
                <th className="px-5 py-3 font-medium">Job</th>
                <th className="px-5 py-3 font-medium">Stage</th>
                <th className="px-5 py-3 font-medium">Scheduled At</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {scheduled.map((interview) => (
                <tr key={interview.id}>
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-800">
                      {interview.candidate_name}
                    </p>

                    <p className="text-xs text-secondary-text">
                      {interview.candidate_email}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {interview.job_title}
                  </td>

                  <td className="px-5 py-4 text-xs text-slate-600">
                    {interview.application_stage}
                  </td>

                  <td className="px-5 py-4 text-xs text-slate-600">
                    {formatDateTime(interview.scheduled_at)}
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                      {interview.status}
                    </span>
                  </td>
                </tr>
              ))}

              {scheduled.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-12 text-center text-sm text-secondary-text"
                  >
                    No upcoming interviews assigned to you.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="hf-card overflow-hidden">

        <div className="border-b border-border p-5">
          <h3 className="font-semibold text-slate-900">
            Assigned Applications
          </h3>

          <p className="mt-1 text-xs text-secondary-text">
            Applications assigned to your interviewer account
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {applications.slice(0, 6).map((application) => (
            <div
              key={application.id}
              className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {application.candidate_name}
                </p>

                <p className="mt-1 text-xs text-secondary-text">
                  {application.candidate_email}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-sm text-slate-700">
                  {application.job_title}
                </p>

                <p className="mt-1 text-xs text-secondary-text">
                  {application.stage}
                </p>
              </div>
            </div>
          ))}

          {applications.length === 0 && (
            <p className="px-5 py-10 text-center text-sm text-secondary-text">
              No applications have been assigned to you yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
