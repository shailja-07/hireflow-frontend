
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  XCircle,
  AlertCircle,
  X,
  Pencil,
  Ban,
  Video,
} from "lucide-react";

import api from "../services/api";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDateTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const toLocalInputValue = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

const getError = (error, fallback) =>
  error.response?.data?.message || fallback;

const statusStyles = {
  SCHEDULED: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-700",
};

// --------------------------------------------------
// Status Badge
// --------------------------------------------------

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        statusStyles[status] || "bg-slate-100 text-slate-700"
      }`}
    >
      {status || "UNKNOWN"}
    </span>
  );
}

// --------------------------------------------------
// Reusable Modal
// --------------------------------------------------

function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h2 className="font-bold text-slate-900">
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6">
          {children}
        </div>
      </section>
    </div>
  );
}

// --------------------------------------------------
// Schedule Interview Modal
// --------------------------------------------------

function ScheduleModal({
  applications,
  onClose,
  onSaved,
}) {
  const [applicationId, setApplicationId] = useState("");
  const [interviewerId, setInterviewerId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");

  const [assignments, setAssignments] = useState([]);

  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  // Calculate the minimum date once when the modal opens.
  const [minimumDateTime] = useState(
    () => toLocalInputValue(new Date())
  );

  useEffect(() => {
    let active = true;

    const loadAssignments = async () => {
      setAssignments([]);
      setInterviewerId("");

      if (!applicationId) {
        setLoadingAssignments(false);
        return;
      }

      setLoadingAssignments(true);
      setError("");

      try {
        const response = await api.get(
          `/applications/${applicationId}/assignments`
        );

        if (active) {
          setAssignments(
            response.data.data.assignments || []
          );
        }
      } catch (err) {
        if (active) {
          setError(
            getError(
              err,
              "Unable to load assigned interviewers."
            )
          );
        }
      } finally {
        if (active) {
          setLoadingAssignments(false);
        }
      }
    };

    loadAssignments();

    return () => {
      active = false;
    };
  }, [applicationId]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (!applicationId || !interviewerId || !scheduledAt) {
      setError("Please complete all required fields.");
      return;
    }

    const date = new Date(scheduledAt);

    if (Number.isNaN(date.getTime())) {
      setError("Please enter a valid interview date and time.");
      return;
    }

    if (date.getTime() <= Date.now()) {
      setError("Please select a future date and time.");
      return;
    }

    setSaving(true);

    try {
      await api.post(
        `/interviews/applications/${applicationId}`,
        {
          interviewerId: Number(interviewerId),
          scheduledAt: date.toISOString(),
        }
      );

      await onSaved();
    } catch (err) {
      setError(
        getError(err, "Unable to schedule interview.")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Schedule interview"
      onClose={onClose}
    >
      <form
        onSubmit={submit}
        className="space-y-5"
      >
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Application *
          </label>

          <select
            required
            value={applicationId}
            onChange={(event) =>
              setApplicationId(event.target.value)
            }
            className="hf-input w-full"
          >
            <option value="">
              Select an application
            </option>

            {applications.map((application) => (
              <option
                key={application.id}
                value={application.id}
              >
                {application.candidate_name} — {application.job_title}
              </option>
            ))}
          </select>

          <p className="mt-1 text-xs text-slate-500">
            Only applications currently in the INTERVIEW stage are shown.
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Assigned interviewer *
          </label>

          <select
            required
            value={interviewerId}
            onChange={(event) =>
              setInterviewerId(event.target.value)
            }
            disabled={
              !applicationId || loadingAssignments
            }
            className="hf-input w-full"
          >
            <option value="">
              {loadingAssignments
                ? "Loading interviewers..."
                : "Select an assigned interviewer"}
            </option>

            {assignments.map((person) => (
              <option
                key={person.id}
                value={person.id}
              >
                {person.name} — {person.email}
              </option>
            ))}
          </select>

          {applicationId &&
            !loadingAssignments &&
            assignments.length === 0 && (
              <p className="mt-1 text-xs text-amber-700">
                No interviewers are assigned to this application.
                Assign an interviewer first.
              </p>
            )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Interview date and time *
          </label>

          <input
            type="datetime-local"
            required
            min={minimumDateTime}
            value={scheduledAt}
            onChange={(event) =>
              setScheduledAt(event.target.value)
            }
            className="hf-input w-full"
          />

          <p className="mt-1 text-xs text-slate-500">
            The selected local time is converted to an ISO timestamp before sending it to the backend.
          </p>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="hf-button-secondary"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              saving ||
              loadingAssignments ||
              !applicationId ||
              !interviewerId ||
              !scheduledAt
            }
            className="hf-button-primary"
          >
            {saving
              ? "Scheduling..."
              : "Schedule interview"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// --------------------------------------------------
// Reschedule Interview Modal
// --------------------------------------------------

function RescheduleModal({
  interview,
  onClose,
  onSaved,
}) {
  const [scheduledAt, setScheduledAt] = useState(
    () => toLocalInputValue(interview.scheduled_at)
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Calculate the minimum date once when the modal opens.
  const [minimumDateTime] = useState(
    () => toLocalInputValue(new Date())
  );

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (!scheduledAt) {
      setError("Please select a date and time.");
      return;
    }

    const date = new Date(scheduledAt);

    if (Number.isNaN(date.getTime())) {
      setError("Please enter a valid interview date and time.");
      return;
    }

    if (date.getTime() <= Date.now()) {
      setError("Select a future interview date and time.");
      return;
    }

    setSaving(true);

    try {
      await api.patch(
        `/interviews/${interview.id}`,
        {
          scheduledAt: date.toISOString(),
        }
      );

      await onSaved();
    } catch (err) {
      setError(
        getError(err, "Unable to reschedule interview.")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Reschedule interview"
      onClose={onClose}
    >
      <form
        onSubmit={submit}
        className="space-y-5"
      >
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-sm font-semibold text-slate-800">
            {interview.candidate_name}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {interview.job_title} · {interview.interviewer_name}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Current schedule: {formatDateTime(interview.scheduled_at)}
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            New date and time *
          </label>

          <input
            type="datetime-local"
            required
            min={minimumDateTime}
            value={scheduledAt}
            onChange={(event) =>
              setScheduledAt(event.target.value)
            }
            className="hf-input w-full"
          />
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="hf-button-secondary"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving || !scheduledAt}
            className="hf-button-primary"
          >
            {saving
              ? "Saving..."
              : "Save new schedule"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// --------------------------------------------------
// Main Interviews Page
// --------------------------------------------------

export default function Interviews() {
  const [user, setUser] = useState(null);

  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [rescheduleInterview, setRescheduleInterview] =
    useState(null);

  // Store current time in state instead of calling Date.now()
  // directly during rendering.
  const [currentTime, setCurrentTime] = useState(
    () => Date.now()
  );

  const isRecruiter = user?.role === "RECRUITER";
  const isInterviewer = user?.role === "INTERVIEWER";

  // ------------------------------------------------
  // Load interviews and user information
  // ------------------------------------------------

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        userResponse,
        interviewResponse,
      ] = await Promise.all([
        api.get("/auth/me"),
        api.get("/interviews"),
      ]);

      const currentUser =
        userResponse.data.data.user;

      setUser(currentUser);

      setInterviews(
        interviewResponse.data.data.interviews || []
      );

      setCurrentTime(Date.now());

      if (currentUser.role === "RECRUITER") {
        const applicationResponse = await api.get(
          "/applications",
          {
            params: {
              stage: "INTERVIEW",
              page: 1,
              limit: 100,
              sortBy: "updatedAt",
              order: "desc",
            },
          }
        );

        setApplications(
          applicationResponse.data.data.applications || []
        );
      } else {
        setApplications([]);
      }
    } catch (err) {
      setError(
        getError(err, "Unable to load interviews.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ------------------------------------------------
  // Notification
  // ------------------------------------------------

  const showNotice = (message) => {
    setNotice(message);

    window.setTimeout(() => {
      setNotice("");
    }, 3500);
  };

  // ------------------------------------------------
  // Refresh
  // ------------------------------------------------

  const refresh = async () => {
    await loadData();
  };

  // ------------------------------------------------
  // Update interview status
  // ------------------------------------------------

  const updateStatus = async (interview, status) => {
    const action =
      status === "COMPLETED"
        ? "mark this interview as completed"
        : "cancel this interview";

    if (!window.confirm(`Are you sure you want to ${action}?`)) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      await api.patch(
        `/interviews/${interview.id}`,
        { status }
      );

      await loadData();

      showNotice(
        status === "COMPLETED"
          ? "Interview marked as completed."
          : "Interview cancelled."
      );
    } catch (err) {
      setError(
        getError(err, "Unable to update interview.")
      );
    } finally {
      setBusy(false);
    }
  };

  // ------------------------------------------------
  // Search and status filtering
  // ------------------------------------------------

  const filteredInterviews = useMemo(() => {
    const query = search.trim().toLowerCase();

    return interviews.filter((interview) => {
      const matchesSearch =
        !query ||
        interview.candidate_name?.toLowerCase().includes(query) ||
        interview.candidate_email?.toLowerCase().includes(query) ||
        interview.job_title?.toLowerCase().includes(query) ||
        interview.interviewer_name?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        interview.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [interviews, search, statusFilter]);

  // ------------------------------------------------
  // Interview statistics
  // ------------------------------------------------

  const upcoming = filteredInterviews.filter(
    (item) =>
      item.status === "SCHEDULED" &&
      new Date(item.scheduled_at).getTime() >= currentTime
  );

  const completed = filteredInterviews.filter(
    (item) => item.status === "COMPLETED"
  );

  const cancelled = filteredInterviews.filter(
    (item) => item.status === "CANCELLED"
  );

  // ------------------------------------------------
  // Loading state
  // ------------------------------------------------

  if (loading && !user) {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm text-slate-500">
        Loading interview workspace...
      </div>
    );
  }

  // ------------------------------------------------
  // Authentication state
  // ------------------------------------------------

  if (!user) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error || "Unable to identify your account."}
      </div>
    );
  }

  // ------------------------------------------------
  // Role validation
  // ------------------------------------------------

  if (!isRecruiter && !isInterviewer) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        You do not have permission to access interviews.
      </div>
    );
  }

  // ------------------------------------------------
  // Main UI
  // ------------------------------------------------

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Interviews
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {isRecruiter
              ? "Schedule and manage interviews across your recruitment pipeline."
              : "Review your assigned interviews and update their completion status."}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="hf-button-secondary inline-flex items-center gap-2"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          {isRecruiter && (
            <button
              type="button"
              onClick={() => setScheduleOpen(true)}
              disabled={applications.length === 0}
              className="hf-button-primary inline-flex items-center gap-2"
            >
              <Plus size={17} />
              Schedule interview
            </button>
          )}
        </div>
      </div>

      {/* Success Notification */}

      {notice && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 size={17} />
          {notice}
        </div>
      )}

      {/* Error Notification */}

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle
            size={17}
            className="mt-0.5 shrink-0"
          />

          <span className="min-w-0 flex-1">
            {error}
          </span>

          <button
            type="button"
            onClick={() => setError("")}
            className="rounded p-1 hover:bg-red-100"
            aria-label="Dismiss error"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Statistics Cards */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="hf-card">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Total interviews
            </p>

            <CalendarDays
              className="text-blue-600"
              size={20}
            />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {interviews.length}
          </p>
        </div>

        <div className="hf-card">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Upcoming
            </p>

            <Clock3
              className="text-amber-600"
              size={20}
            />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {upcoming.length}
          </p>
        </div>

        <div className="hf-card">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Completed
            </p>

            <CheckCircle2
              className="text-emerald-600"
              size={20}
            />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {completed.length}
          </p>
        </div>

        <div className="hf-card">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Cancelled
            </p>

            <XCircle
              className="text-red-600"
              size={20}
            />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {cancelled.length}
          </p>
        </div>

      </div>

      {/* Search and Filters */}

      <section className="hf-card space-y-4">
        <div className="grid gap-3 md:grid-cols-2">

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search candidate, job, or interviewer..."
              className="hf-input w-full pl-10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            className="hf-input w-full"
          >
            <option value="ALL">
              All interview statuses
            </option>

            <option value="SCHEDULED">
              Scheduled
            </option>

            <option value="COMPLETED">
              Completed
            </option>

            <option value="CANCELLED">
              Cancelled
            </option>
          </select>

        </div>
      </section>

      {/* Interviews Table */}

      <section className="hf-card overflow-hidden p-0">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-slate-900">
              {isRecruiter
                ? "All interviews"
                : "My interviews"}
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              {filteredInterviews.length} interview(s) shown
            </p>
          </div>

          <Video
            size={20}
            className="text-slate-400"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">

            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">
                  Candidate
                </th>

                <th className="px-4 py-3">
                  Job opening
                </th>

                {isRecruiter && (
                  <th className="px-4 py-3">
                    Interviewer
                  </th>
                )}

                <th className="px-4 py-3">
                  Date and time
                </th>

                <th className="px-4 py-3">
                  Status
                </th>

                <th className="px-4 py-3">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (
                <tr>
                  <td
                    colSpan={isRecruiter ? 6 : 5}
                    className="px-5 py-14 text-center text-sm text-slate-500"
                  >
                    Loading interviews...
                  </td>
                </tr>
              ) : filteredInterviews.length === 0 ? (
                <tr>
                  <td
                    colSpan={isRecruiter ? 6 : 5}
                    className="px-5 py-14 text-center"
                  >
                    <div className="mx-auto flex max-w-sm flex-col items-center">

                      <div className="mb-3 rounded-full bg-slate-100 p-3 text-slate-400">
                        <CalendarDays size={22} />
                      </div>

                      <p className="font-semibold text-slate-800">
                        No interviews found
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {isRecruiter
                          ? "Schedule an interview for an application in the Interview stage."
                          : "Your assigned interviews will appear here."}
                      </p>

                    </div>
                  </td>
                </tr>
              ) : (
                filteredInterviews.map((interview) => (
                  <tr
                    key={interview.id}
                    className="hover:bg-slate-50/80"
                  >

                    {/* Candidate */}

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-900">
                        {interview.candidate_name}
                      </p>

                      <p className="mt-0.5 text-xs text-slate-500">
                        {interview.candidate_email}
                      </p>

                      <p className="mt-1 text-[11px] text-slate-400">
                        Interview #{interview.id}
                      </p>
                    </td>

                    {/* Job */}

                    <td className="px-4 py-4">
                      <p className="text-sm font-medium text-slate-800">
                        {interview.job_title}
                      </p>

                      <p className="mt-0.5 text-xs text-slate-500">
                        {interview.department}
                      </p>
                    </td>

                    {/* Interviewer */}

                    {isRecruiter && (
                      <td className="px-4 py-4">
                        <p className="text-sm font-medium text-slate-800">
                          {interview.interviewer_name}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-500">
                          {interview.interviewer_email}
                        </p>
                      </td>
                    )}

                    {/* Schedule */}

                    <td className="px-4 py-4">
                      <p className="text-sm font-medium text-slate-800">
                        {formatDate(interview.scheduled_at)}
                      </p>

                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatTime(interview.scheduled_at)}
                      </p>
                    </td>

                    {/* Status */}

                    <td className="px-4 py-4">
                      <StatusBadge status={interview.status} />
                    </td>

                    {/* Actions */}

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1">

                        {isRecruiter &&
                          interview.status === "SCHEDULED" && (
                            <>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  setRescheduleInterview(interview)
                                }
                                className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-700 disabled:opacity-50"
                                title="Reschedule"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  updateStatus(
                                    interview,
                                    "CANCELLED"
                                  )
                                }
                                className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                                title="Cancel interview"
                              >
                                <Ban size={16} />
                              </button>
                            </>
                          )}

                        {isInterviewer &&
                          interview.status === "SCHEDULED" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                updateStatus(
                                  interview,
                                  "COMPLETED"
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <CheckCircle2 size={15} />
                              Complete
                            </button>
                          )}

                        {interview.status !== "SCHEDULED" && (
                          <span className="px-2 text-xs text-slate-400">
                            No actions
                          </span>
                        )}

                      </div>
                    </td>

                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>
      </section>

      {/* Schedule Modal */}

      {isRecruiter && scheduleOpen && (
        <ScheduleModal
          applications={applications}
          onClose={() => setScheduleOpen(false)}
          onSaved={async () => {
            setScheduleOpen(false);

            await loadData();

            showNotice(
              "Interview scheduled successfully."
            );
          }}
        />
      )}

      {/* Reschedule Modal */}

      {isRecruiter && rescheduleInterview && (
        <RescheduleModal
          interview={rescheduleInterview}
          onClose={() => setRescheduleInterview(null)}
          onSaved={async () => {
            setRescheduleInterview(null);

            await loadData();

            showNotice(
              "Interview rescheduled successfully."
            );
          }}
        />
      )}

    </div>
  );
}
