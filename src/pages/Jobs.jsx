
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Archive,
  BriefcaseBusiness,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Eye,
  LoaderCircle,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  X,
  Pencil,
} from "lucide-react";

import api from "../services/api";

import JobFormModal from "../components/jobs/JobFormModal";
import JobDetailsModal from "../components/jobs/JobDetailsModal";

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function StatusBadge({ status }) {
  const styles = {
    OPEN: "bg-green-50 text-green-700",
    CLOSED: "bg-amber-50 text-amber-700",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      <span
        className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
          status === "OPEN" ? "bg-green-600" : "bg-amber-500"
        }`}
      />

      {status || "UNKNOWN"}
    </span>
  );
}

function Toast({ message, type, onClose }) {
  if (!message) return null;

  const isError = type === "error";

  return (
    <div
      role="status"
      className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
        isError
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-green-200 bg-green-50 text-green-700"
      }`}
    >
      <div className="flex items-center gap-2">
        {isError ? (
          <CircleAlert size={17} />
        ) : (
          <CheckCircle2 size={17} />
        )}

        <span>{message}</span>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss message"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export default function Jobs() {
  const [jobs, setJobs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("active");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");

  const [formOpen, setFormOpen] = useState(false);
  const [formJob, setFormJob] = useState(null);

  const [detailsJob, setDetailsJob] = useState(null);

  const [actionId, setActionId] = useState(null);

  const [toast, setToast] = useState({
    message: "",
    type: "success",
  });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const clearToast = () => {
    setToast({ message: "", type: "success" });
  };

  const fetchJobs = useCallback(async (silent = false) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await api.get("/jobs", {
        params: {
          includeArchived: true,
        },
      });

      const fetchedJobs = response.data?.data?.jobs;

      if (!Array.isArray(fetchedJobs)) {
        throw new Error("The server returned an invalid jobs response.");
      }

      setJobs(fetchedJobs);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load jobs."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const activeJobs = useMemo(
    () => jobs.filter((job) => !job.archived_at),
    [jobs]
  );

  const archivedJobs = useMemo(
    () => jobs.filter((job) => Boolean(job.archived_at)),
    [jobs]
  );

  const currentJobs =
    activeTab === "active" ? activeJobs : archivedJobs;

  const departments = useMemo(() => {
    return [
      ...new Set(
        currentJobs
          .map((job) => job.department)
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [currentJobs]);

  const filteredJobs = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return currentJobs
      .filter((job) => {
        const matchesSearch =
          !normalizedSearch ||
          job.title?.toLowerCase().includes(normalizedSearch) ||
          job.department?.toLowerCase().includes(normalizedSearch);

        const matchesStatus =
          statusFilter === "ALL" ||
          job.status === statusFilter;

        const matchesDepartment =
          departmentFilter === "ALL" ||
          job.department === departmentFilter;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesDepartment
        );
      })
      .sort(
        (a, b) =>
          new Date(b.created_at || 0) -
          new Date(a.created_at || 0)
      );
  }, [
    currentJobs,
    search,
    statusFilter,
    departmentFilter,
  ]);

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setDepartmentFilter("ALL");
  };

  const openCreateModal = () => {
    setFormJob(null);
    setFormOpen(true);
  };

  const openEditModal = (job) => {
    setDetailsJob(null);
    setFormJob(job);
    setFormOpen(true);
  };

  const handleSaveJob = async (payload) => {
    if (formJob) {
      await api.patch(`/jobs/${formJob.id}`, payload);

      showToast("Job updated successfully.");
    } else {
      await api.post("/jobs", payload);

      showToast("Job created successfully.");
      setActiveTab("active");
    }

    await fetchJobs(true);
  };

  const handleArchive = async (job) => {
    const confirmed = window.confirm(
      `Archive "${job.title}"?\n\nExisting applications will be retained.`
    );

    if (!confirmed) return;

    setActionId(job.id);
    clearToast();

    try {
      await api.patch(`/jobs/${job.id}/archive`);

      showToast("Job archived successfully.");

      if (detailsJob?.id === job.id) {
        setDetailsJob(null);
      }

      await fetchJobs(true);
    } catch (err) {
      showToast(
        err.response?.data?.message ||
        "Unable to archive this job.",
        "error"
      );
    } finally {
      setActionId(null);
    }
  };

  const handleRestore = async (job) => {
    const confirmed = window.confirm(
      `Restore "${job.title}"?`
    );

    if (!confirmed) return;

    setActionId(job.id);
    clearToast();

    try {
      await api.patch(`/jobs/${job.id}/restore`);

      showToast("Job restored successfully.");

      if (detailsJob?.id === job.id) {
        setDetailsJob(null);
      }

      await fetchJobs(true);
    } catch (err) {
      showToast(
        err.response?.data?.message ||
        "Unable to restore this job.",
        "error"
      );
    } finally {
      setActionId(null);
    }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    resetFilters();
    clearToast();
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5">

      {/* Page heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[1.4px] text-secondary-text">
            RECRUITMENT MANAGEMENT
          </p>

          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Jobs management
          </h2>

          <p className="mt-1 text-sm text-secondary-text">
            Create, manage and organize your job openings and archived roles.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="hf-button-primary"
        >
          <Plus size={17} />
          Create job
        </button>
      </section>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={clearToast}
      />

      {/* Summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="hf-card flex items-center gap-4 p-4">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <BriefcaseBusiness size={21} />
          </div>

          <div>
            <p className="text-xs text-secondary-text">
              Current jobs
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              {activeJobs.length}
            </p>
          </div>
        </div>

        <div className="hf-card flex items-center gap-4 p-4">
          <div className="rounded-xl bg-green-50 p-3 text-green-600">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <p className="text-xs text-secondary-text">
              Open positions
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              {activeJobs.filter((job) => job.status === "OPEN").length}
            </p>
          </div>
        </div>

        <div className="hf-card flex items-center gap-4 p-4">
          <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
            <Archive size={21} />
          </div>

          <div>
            <p className="text-xs text-secondary-text">
              Archived jobs
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              {archivedJobs.length}
            </p>
          </div>
        </div>
      </section>

      {/* Filters and tabs */}
      <section className="hf-card flex flex-col justify-between gap-4 p-4 xl:flex-row xl:items-center">

        <div
          className="flex w-fit items-center gap-1 rounded-lg bg-slate-100 p-1"
          role="tablist"
          aria-label="Job views"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "active"}
            onClick={() => switchTab("active")}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition ${
              activeTab === "active"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Active ({activeJobs.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "archived"}
            onClick={() => switchTab("archived")}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition ${
              activeTab === "archived"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Archived ({archivedJobs.length})
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">

          <div className="relative min-w-0 sm:w-64">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary-text"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search job title or department..."
              aria-label="Search jobs"
              className="hf-input h-10 pl-9"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="hf-input h-10 sm:w-36"
          >
            <option value="ALL">All statuses</option>
            <option value="OPEN">Open</option>
            <option value="CLOSED">Closed</option>
          </select>

          <select
            aria-label="Filter by department"
            value={departmentFilter}
            onChange={(event) =>
              setDepartmentFilter(event.target.value)
            }
            className="hf-input h-10 sm:w-44"
          >
            <option value="ALL">All departments</option>

            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={resetFilters}
            className="hf-button-secondary h-10"
          >
            Reset
          </button>

          <button
            type="button"
            onClick={() => fetchJobs(true)}
            disabled={refreshing}
            aria-label="Refresh jobs"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-border px-3 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
          </button>
        </div>
      </section>

      {/* Error */}
      {error && (
        <section
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <CircleAlert size={18} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">
              Unable to load jobs
            </p>

            <p className="mt-1">
              {error}
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchJobs()}
            className="font-semibold underline"
          >
            Retry
          </button>
        </section>
      )}

      {/* Jobs table */}
      <section className="hf-card overflow-hidden">

        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {activeTab === "active" ? "Current job openings" : "Archived job openings"}
            </h3>

            <p className="mt-1 text-xs text-secondary-text">
              Showing {filteredJobs.length} of {currentJobs.length} jobs
            </p>
          </div>

          <span className="hidden items-center gap-1.5 text-xs text-secondary-text sm:flex">
            <Clock3 size={14} />
            Newest first
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <LoaderCircle
              size={27}
              className="animate-spin text-primary"
            />

            <p className="text-sm text-secondary-text">
              Loading job openings...
            </p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
            <div className="rounded-2xl bg-slate-100 p-4 text-slate-500">
              <BriefcaseBusiness size={30} />
            </div>

            <h3 className="mt-4 text-base font-semibold text-slate-900">
              {currentJobs.length === 0
                ? activeTab === "active"
                  ? "No active jobs yet"
                  : "No archived jobs"
                : "No matching jobs"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-secondary-text">
              {currentJobs.length === 0
                ? activeTab === "active"
                  ? "Create your first job opening to start managing recruitment."
                  : "Jobs you archive will appear here."
                : "Try changing your search or filters."}
            </p>

            {activeTab === "active" && currentJobs.length === 0 && (
              <button
                type="button"
                onClick={openCreateModal}
                className="hf-button-primary mt-5"
              >
                <Plus size={16} />
                Create job
              </button>
            )}

            {(search || statusFilter !== "ALL" || departmentFilter !== "ALL") && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 text-sm font-semibold text-primary hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse text-left">
              <thead className="border-b border-border bg-slate-50">
                <tr>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500">
                    Job title
                  </th>

                  <th className="px-4 py-3 text-xs font-semibold text-slate-500">
                    Department
                  </th>

                  <th className="px-4 py-3 text-xs font-semibold text-slate-500">
                    Applications
                  </th>

                  <th className="px-4 py-3 text-xs font-semibold text-slate-500">
                    Status
                  </th>

                  <th className="px-4 py-3 text-xs font-semibold text-slate-500">
                    Created
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {filteredJobs.map((job) => (
                  <tr
                    key={job.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-primary">
                          <BriefcaseBusiness size={17} />
                        </div>

                        <div className="min-w-0">
                          <p className="max-w-xs truncate text-sm font-semibold text-slate-900">
                            {job.title}
                          </p>

                          <p className="mt-0.5 text-[11px] text-secondary-text">
                            Job ID: {job.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {job.department}
                    </td>

                    <td className="px-4 py-4">
                      <span className="text-sm font-semibold tabular-nums text-primary">
                        {job.application_count ?? 0}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      {activeTab === "archived" ? (
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                          ARCHIVED
                        </span>
                      ) : (
                        <StatusBadge status={job.status} />
                      )}
                    </td>

                    <td className="px-4 py-4 text-xs text-secondary-text">
                      {formatDate(job.created_at)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">

                        <button
                          type="button"
                          onClick={() => setDetailsJob(job)}
                          title="View job"
                          aria-label={`View ${job.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-white text-slate-600 transition hover:bg-slate-100"
                        >
                          <Eye size={15} />
                        </button>

                        {activeTab === "active" ? (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(job)}
                              title="Edit job"
                              aria-label={`Edit ${job.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-white text-slate-600 transition hover:bg-slate-100"
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleArchive(job)}
                              disabled={actionId === job.id}
                              title="Archive job"
                              aria-label={`Archive ${job.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-white text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                            >
                              {actionId === job.id ? (
                                <LoaderCircle size={15} className="animate-spin" />
                              ) : (
                                <Archive size={15} />
                              )}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleRestore(job)}
                            disabled={actionId === job.id}
                            title="Restore job"
                            aria-label={`Restore ${job.title}`}
                            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-green-200 bg-green-50 px-2.5 text-xs font-semibold text-green-700 transition hover:bg-green-100 disabled:opacity-50"
                          >
                            {actionId === job.id ? (
                              <LoaderCircle size={14} className="animate-spin" />
                            ) : (
                              <RotateCcw size={14} />
                            )}

                            Restore
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredJobs.length > 0 && (
          <div className="flex flex-col gap-2 border-t border-border px-5 py-3 text-xs text-secondary-text sm:flex-row sm:items-center sm:justify-between">
            <span>
              {filteredJobs.length} job{filteredJobs.length === 1 ? "" : "s"} displayed
            </span>

            <span>
              Application records are retained when a job is archived.
            </span>
          </div>
        )}
      </section>

      {/* Create / Edit modal */}
      <JobFormModal
        open={formOpen}
        job={formJob}
        onClose={() => {
          setFormOpen(false);
          setFormJob(null);
        }}
        onSave={handleSaveJob}
      />

      {/* Details modal */}
      <JobDetailsModal
        job={detailsJob}
        onClose={() => setDetailsJob(null)}
        onEdit={openEditModal}
      />
    </div>
  );
}
