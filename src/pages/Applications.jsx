
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Download,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  X,
  CheckCircle2,
  AlertCircle,
  Users,
  History,
  ArrowRight,
  RotateCcw
} from "lucide-react";
import api from "../services/api";

const STAGES = [
  "APPLIED",
  "SCREENING",
  "INTERVIEW",
  "OFFER",
  "HIRED",
  "REJECTED"
];

const SOURCES = [
  "LinkedIn",
  "Indeed",
  "Company Website",
  "Referral",
  "Campus",
  "Other"
];

const stageColors = {
  APPLIED: "bg-slate-100 text-slate-700",
  SCREENING: "bg-blue-100 text-blue-700",
  INTERVIEW: "bg-violet-100 text-violet-700",
  OFFER: "bg-amber-100 text-amber-700",
  HIRED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700"
};

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const formatDateTime = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const getError = (error, fallback) =>
  error.response?.data?.message || fallback;

function StageBadge({ stage }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        stageColors[stage] || "bg-slate-100 text-slate-700"
      }`}
    >
      {stage}
    </span>
  );
}

function Modal({ title, onClose, children, wide = false }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={`max-h-[92vh] w-full overflow-y-auto rounded-2xl bg-white shadow-2xl ${
          wide ? "max-w-3xl" : "max-w-xl"
        }`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </section>
    </div>
  );
}

function ApplicationForm({ application, jobs, onClose, onSaved }) {
  const editing = Boolean(application);

  const [form, setForm] = useState({
    jobId: application?.job_id || "",
    candidateName: application?.candidate_name || "",
    candidateEmail: application?.candidate_email || "",
    source: application?.source || "LinkedIn",
    notes: application?.notes || ""
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      if (editing) {
        await api.patch(`/applications/${application.id}`, {
          candidateName: form.candidateName.trim(),
          candidateEmail: form.candidateEmail.trim(),
          source: form.source.trim(),
          notes: form.notes
        });
      } else {
        await api.post("/applications", {
          ...form,
          jobId: Number(form.jobId),
          candidateName: form.candidateName.trim(),
          candidateEmail: form.candidateEmail.trim(),
          source: form.source.trim()
        });
      }

      onSaved();
    } catch (err) {
      setError(getError(err, "Unable to save application."));
    } finally {
      setSaving(false);
    }
  };

  const activeJobs = jobs.filter(
    (job) => !job.archived_at && job.status === "OPEN"
  );

  return (
    <Modal
      title={editing ? "Edit application" : "Add new application"}
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-5">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {!editing && (
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Job opening *
            </label>
            <select
              required
              value={form.jobId}
              onChange={(e) => update("jobId", e.target.value)}
              className="hf-input w-full"
            >
              <option value="">Select a job</option>
              {activeJobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} — {job.department}
                </option>
              ))}
            </select>
            {activeJobs.length === 0 && (
              <p className="mt-1 text-xs text-amber-700">
                No open, active job openings are available.
              </p>
            )}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Candidate name *
          </label>
          <input
            required
            minLength={2}
            maxLength={150}
            value={form.candidateName}
            onChange={(e) => update("candidateName", e.target.value)}
            className="hf-input w-full"
            placeholder="Enter candidate's full name"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Email address *
          </label>
          <input
            required
            type="email"
            maxLength={255}
            value={form.candidateEmail}
            onChange={(e) => update("candidateEmail", e.target.value)}
            className="hf-input w-full"
            placeholder="candidate@example.com"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Application source *
          </label>
          <select
            required
            value={form.source}
            onChange={(e) => update("source", e.target.value)}
            className="hf-input w-full"
          >
            {SOURCES.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Notes
          </label>
          <textarea
            rows={4}
            maxLength={5000}
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
            className="hf-input w-full resize-y"
            placeholder="Add relevant candidate notes..."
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
            disabled={saving || (!editing && activeJobs.length === 0)}
            className="hf-button-primary"
          >
            {saving ? "Saving..." : editing ? "Save changes" : "Create application"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ApplicationDetails({ applicationId, onClose }) {
  const [application, setApplication] = useState(null);
  const [history, setHistory] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const [applicationResponse, historyResponse, assignmentResponse, feedbackResponse] =
          await Promise.all([
            api.get(`/applications/${applicationId}`),
            api.get(`/applications/${applicationId}/history`),
            api.get(`/applications/${applicationId}/assignments`),
            api.get(`/applications/${applicationId}/feedback`)
          ]);

        if (!active) return;

        setApplication(applicationResponse.data.data.application);
        setHistory(historyResponse.data.data.history || []);
        setAssignments(assignmentResponse.data.data.assignments || []);
        setFeedback(feedbackResponse.data.data.feedback || []);
      } catch (err) {
        if (active) {
          setError(getError(err, "Unable to load application details."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [applicationId]);

  return (
    <Modal title="Application details" onClose={onClose} wide>
      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading application details...
        </div>
      ) : error ? (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : application ? (
        <div className="space-y-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {application.candidate_name}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {application.candidate_email}
              </p>
              <p className="mt-2 text-sm font-medium text-slate-700">
                {application.job_title}
              </p>
              <p className="text-xs text-slate-500">
                {application.job_department}
              </p>
            </div>
            <StageBadge stage={application.stage} />
          </div>

          <div className="grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Source</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {application.source}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Applied on</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {formatDate(application.applied_at)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Last updated</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {formatDate(application.updated_at)}
              </p>
            </div>
          </div>

          <section>
            <h4 className="mb-2 font-bold text-slate-900">Candidate notes</h4>
            <p className="whitespace-pre-wrap rounded-lg border border-slate-200 p-3 text-sm leading-6 text-slate-700">
              {application.notes || "No notes have been added."}
            </p>
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2">
              <Users size={18} className="text-slate-500" />
              <h4 className="font-bold text-slate-900">Assigned interviewers</h4>
            </div>
            {assignments.length ? (
              <div className="space-y-2">
                {assignments.map((person) => (
                  <div
                    key={person.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {person.name}
                      </p>
                      <p className="text-xs text-slate-500">{person.email}</p>
                    </div>
                    <span className="text-xs text-slate-500">
                      Assigned {formatDate(person.assigned_at)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No interviewers assigned.
              </p>
            )}
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2">
              <CheckCircle2 size={18} className="text-slate-500" />
              <h4 className="font-bold text-slate-900">Interviewer feedback</h4>
            </div>
            {feedback.length ? (
              <div className="space-y-3">
                {feedback.map((item) => (
                  <div key={item.id} className="rounded-lg border border-slate-200 p-3">
                    <div className="mb-2 flex flex-wrap justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-800">
                        {item.interviewer_name || "Interviewer"}
                      </p>
                      <span className="text-xs text-slate-500">
                        {formatDateTime(item.created_at)}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                      {item.content}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No feedback submitted yet.
              </p>
            )}
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2">
              <History size={18} className="text-slate-500" />
              <h4 className="font-bold text-slate-900">Application history</h4>
            </div>
            {history.length ? (
              <div className="space-y-0">
                {history.map((event, index) => (
                  <div key={event.id} className="relative flex gap-3 pb-5">
                    <div className="flex flex-col items-center">
                      <span className="mt-1 h-2.5 w-2.5 rounded-full bg-blue-600" />
                      {index !== history.length - 1 && (
                        <span className="mt-1 h-full w-px bg-slate-200" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800">
                        {String(event.event_type || "").replaceAll("_", " ")}
                      </p>
                      {event.old_stage && event.new_stage && (
                        <p className="mt-1 text-xs text-slate-600">
                          {event.old_stage} <ArrowRight className="mx-1 inline" size={12} /> {event.new_stage}
                        </p>
                      )}
                      <p className="mt-1 text-xs text-slate-500">
                        {event.actor_name || "System"} · {formatDateTime(event.created_at)}
                      </p>
                      {event.metadata?.reason && (
                        <p className="mt-1 text-xs text-slate-600">
                          Reason: {event.metadata.reason}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No history available.</p>
            )}
          </section>
        </div>
      ) : null}
    </Modal>
  );
}

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1
  });

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [jobId, setJobId] = useState("");
  const [stage, setStage] = useState("");
  const [source, setSource] = useState("");
  const [sortBy, setSortBy] = useState("appliedAt");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState(null);
  const [detailsId, setDetailsId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadJobs = useCallback(async () => {
    try {
      const response = await api.get("/jobs");
      setJobs(response.data.data.jobs || []);
    } catch {
      setJobs([]);
    }
  }, []);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/applications", {
        params: {
          search,
          jobId: jobId || undefined,
          stage: stage || undefined,
          source: source || undefined,
          sortBy,
          order,
          page,
          limit: 10
        }
      });

      const result = response.data.data;

      setApplications(result.applications || []);
      setPagination({
        total: result.total || 0,
        page: result.page || 1,
        limit: result.limit || 10,
        totalPages: Math.max(result.totalPages || 1, 1)
      });

      setSelected([]);
    } catch (err) {
      setError(getError(err, "Unable to load applications."));
    } finally {
      setLoading(false);
    }
  }, [search, jobId, stage, source, sortBy, order, page]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const refresh = async () => {
    await loadApplications();
    await loadJobs();
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setJobId("");
    setStage("");
    setSource("");
    setSortBy("appliedAt");
    setOrder("desc");
    setPage(1);
  };

  const selectedOnPage = useMemo(
    () => applications.length > 0 &&
      applications.every((item) => selected.includes(String(item.id))),
    [applications, selected]
  );

  const toggleAll = (checked) => {
    if (checked) {
      setSelected(applications.map((item) => String(item.id)));
    } else {
      setSelected([]);
    }
  };

  const toggleOne = (id, checked) => {
    setSelected((current) =>
      checked
        ? [...current, String(id)]
        : current.filter((item) => item !== String(id))
    );
  };

  const showNotice = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(""), 3500);
  };

  const saveComplete = async () => {
    setFormOpen(false);
    setEditingApplication(null);
    await refresh();
    showNotice("Application saved successfully.");
  };

  const editApplication = (application) => {
    setEditingApplication(application);
    setFormOpen(true);
  };

  const runPipelineAction = async (application, action) => {
    const labels = {
      advance: "advance this application to the next stage",
      reject: "reject this application",
      reinstate: "reinstate this application to its previous stage"
    };

    if (!window.confirm(`Are you sure you want to ${labels[action]}?`)) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      let response;

      if (action === "advance") {
        response = await api.post(
          `/pipeline/applications/${application.id}/advance`
        );
      } else if (action === "reject") {
        response = await api.post(
          `/pipeline/applications/${application.id}/reject`,
          { reason: "" }
        );
      } else {
        response = await api.post(
          `/pipeline/applications/${application.id}/reinstate`
        );
      }

      // The pipeline API returns the updated stage information in data.
      // The service currently returns newStage for advance,
      // rejectedFromStage for reject, and restoredStage for reinstate.
      const updatedApplication = response.data.data || {};
      const now = new Date().toISOString();

      const newStage =
        action === "advance"
          ? updatedApplication.newStage
          : action === "reject"
            ? "REJECTED"
            : updatedApplication.restoredStage;

      if (!newStage) {
        throw new Error(
          "The server did not return the updated application stage."
        );
      }

      setApplications((current) =>
        current.map((item) =>
          String(item.id) === String(application.id)
            ? {
                ...item,
                stage: newStage,
                stage_changed_at:
                  updatedApplication.stageChangedAt || now,
                updated_at:
                  updatedApplication.updatedAt || now,
                rejected_from_stage:
                  action === "reject"
                    ? updatedApplication.rejectedFromStage ||
                      item.stage
                    : null
              }
            : item
        )
      );

      // Refresh from the server so the UI also receives the canonical
      // database values and any other updated application fields.
      await loadApplications();
      showNotice("Application pipeline updated.");
    } catch (err) {
      setError(getError(err, "Unable to update application stage."));
    } finally {
      setBusy(false);
    }
  };

  const deleteApplication = async (application) => {
    if (
      !window.confirm(
        `Delete the application for ${application.candidate_name}? This is a soft delete.`
      )
    ) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      await api.delete(`/applications/${application.id}`);
      await loadApplications();
      showNotice("Application deleted.");
    } catch (err) {
      setError(getError(err, "Unable to delete application."));
    } finally {
      setBusy(false);
    }
  };

  const runBulkAction = async (action) => {
    if (!selected.length) return;

    const numericIds = selected.map(Number);

    if (numericIds.some((id) => !Number.isSafeInteger(id) || id <= 0)) {
      setError("One or more selected application IDs are invalid.");
      return;
    }

    const actionLabel = action === "advance" ? "advance" : "reject";

    if (
      !window.confirm(
        `${actionLabel === "advance" ? "Advance" : "Reject"} ${numericIds.length} selected application(s)?`
      )
    ) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      const endpoint =
        action === "advance" ? "/applications/bulk-stage" : "/applications/bulk-reject";

      const response = await api.post(endpoint, {
        applicationIds: numericIds
      });

      const result = response.data.data;

      await loadApplications();

      showNotice(
        `${result.successful} successful, ${result.failed} failed out of ${result.total}.`
      );

      if (result.failed > 0) {
        setError(
          result.results
            .filter((item) => !item.success)
            .map((item) => `Application ${item.applicationId}: ${item.error}`)
            .join(" | ")
        );
      }
    } catch (err) {
      setError(getError(err, "Bulk action failed."));
    } finally {
      setBusy(false);
    }
  };

  const exportCsv = async () => {
    setBusy(true);
    setError("");

    try {
      const response = await api.get("/applications/export.csv", {
        responseType: "blob"
      });

      const blob = new Blob([response.data], {
        type: "text/csv;charset=utf-8;"
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `hireflow-applications-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      showNotice("CSV export downloaded.");
    } catch (err) {
      setError(getError(err, "Unable to export applications."));
    } finally {
      setBusy(false);
    }
  };

  const changeSort = (value) => {
    if (sortBy === value) {
      setOrder((current) => current === "asc" ? "desc" : "asc");
    } else {
      setSortBy(value);
      setOrder("desc");
    }
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Applications
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage candidates, track recruitment stages, and review application activity.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCsv}
            disabled={busy}
            className="hf-button-secondary inline-flex items-center gap-2"
          >
            <Download size={16} />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingApplication(null);
              setFormOpen(true);
            }}
            className="hf-button-primary inline-flex items-center gap-2"
          >
            <Plus size={17} />
            Add application
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 size={17} />
          {notice}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <span className="min-w-0 flex-1">{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="shrink-0 rounded p-1 hover:bg-red-100"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <section className="hf-card space-y-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search candidate name or email..."
              className="hf-input w-full pl-10"
            />
          </div>

          <select
            value={jobId}
            onChange={(e) => {
              setJobId(e.target.value);
              setPage(1);
            }}
            className="hf-input w-full"
          >
            <option value="">All job openings</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>

          <select
            value={stage}
            onChange={(e) => {
              setStage(e.target.value);
              setPage(1);
            }}
            className="hf-input w-full"
          >
            <option value="">All stages</option>
            {STAGES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            value={source}
            onChange={(e) => {
              setSource(e.target.value);
              setPage(1);
            }}
            className="hf-input w-full"
          >
            <option value="">All sources</option>
            {SOURCES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Sort by
            </span>
            <button
              type="button"
              onClick={() => changeSort("appliedAt")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                sortBy === "appliedAt"
                  ? "bg-blue-50 text-blue-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              Applied date {sortBy === "appliedAt" ? (order === "asc" ? "↑" : "↓") : ""}
            </button>
            <button
              type="button"
              onClick={() => changeSort("stage")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                sortBy === "stage"
                  ? "bg-blue-50 text-blue-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              Stage {sortBy === "stage" ? (order === "asc" ? "↑" : "↓") : ""}
            </button>
            <button
              type="button"
              onClick={() => changeSort("updatedAt")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                sortBy === "updatedAt"
                  ? "bg-blue-50 text-blue-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              Last updated {sortBy === "updatedAt" ? (order === "asc" ? "↑" : "↓") : ""}
            </button>
          </div>

          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-700"
          >
            <RefreshCw size={14} />
            Clear filters
          </button>
        </div>
      </section>

      {selected.length > 0 && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <p className="text-sm font-semibold text-blue-900">
            {selected.length} application(s) selected
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => runBulkAction("advance")}
              className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              Advance selected
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => runBulkAction("reject")}
              className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              Reject selected
            </button>
            <button
              type="button"
              onClick={() => setSelected([])}
              className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
            >
              Clear selection
            </button>
          </div>
        </section>
      )}

      <section className="hf-card overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-slate-900">All applications</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {pagination.total} total application(s)
            </p>
          </div>
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
            title="Refresh"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="w-10 px-5 py-3">
                  <input
                    type="checkbox"
                    checked={selectedOnPage}
                    onChange={(e) => toggleAll(e.target.checked)}
                    aria-label="Select all applications on this page"
                  />
                </th>
                <th className="px-4 py-3">Candidate</th>
                <th className="px-4 py-3">Job opening</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3">Applied</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center text-sm text-slate-500">
                    Loading applications...
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="mb-3 rounded-full bg-slate-100 p-3 text-slate-400">
                        <Users size={22} />
                      </div>
                      <p className="font-semibold text-slate-800">
                        No applications found
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Try changing your filters or create a new application.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                applications.map((application) => (
                  <tr key={application.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-4">
                      <input
                        type="checkbox"
                        checked={selected.includes(String(application.id))}
                        onChange={(e) =>
                          toggleOne(application.id, e.target.checked)
                        }
                        aria-label={`Select ${application.candidate_name}`}
                      />
                    </td>

                    <td className="px-4 py-4">
                      <p className="text-sm font-semibold text-slate-900">
                        {application.candidate_name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {application.candidate_email}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        ID: {application.id}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="max-w-[210px] truncate text-sm font-medium text-slate-800">
                        {application.job_title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {application.job_department}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {application.source}
                    </td>

                    <td className="px-4 py-4">
                      <StageBadge stage={application.stage} />
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {formatDate(application.applied_at)}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailsId(application.id)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                          title="View details"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => editApplication(application)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-700"
                          title="Edit application"
                        >
                          <Pencil size={16} />
                        </button>

                        {application.stage === "REJECTED" ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => runPipelineAction(application, "reinstate")}
                            className="rounded-lg p-2 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
                            title="Reinstate"
                          >
                            <RotateCcw size={16} />
                          </button>
                        ) : (
                          <>
                            {application.stage !== "HIRED" && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => runPipelineAction(application, "advance")}
                                className="rounded-lg p-2 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
                                title="Advance one stage"
                              >
                                <ArrowRight size={16} />
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => runPipelineAction(application, "reject")}
                              className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                              title="Reject"
                            >
                              <X size={16} />
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => deleteApplication(application)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                          title="Soft delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
          <p className="text-xs text-slate-500">
            Showing {applications.length ? (page - 1) * pagination.limit + 1 : 0}
            {" "}to{" "}
            {(page - 1) * pagination.limit + applications.length}
            {" "}of {pagination.total}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="min-w-24 text-center text-xs font-semibold text-slate-600">
              Page {page} of {pagination.totalPages}
            </span>

            <button
              type="button"
              disabled={page >= pagination.totalPages || loading}
              onClick={() =>
                setPage((current) =>
                  Math.min(pagination.totalPages, current + 1)
                )
              }
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </section>

      {formOpen && (
        <ApplicationForm
          application={editingApplication}
          jobs={jobs}
          onClose={() => {
            setFormOpen(false);
            setEditingApplication(null);
          }}
          onSaved={saveComplete}
        />
      )}

      {detailsId && (
        <ApplicationDetails
          applicationId={detailsId}
          onClose={() => setDetailsId(null)}
        />
      )}
    </div>
  );
}