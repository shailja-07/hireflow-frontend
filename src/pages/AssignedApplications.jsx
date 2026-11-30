
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  History,
  Users,
  MessageSquare,
  X,
  Send,
  AlertCircle,
  CheckCircle2,
  BriefcaseBusiness,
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

const stageStyles = {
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
        stageStyles[stage] || "bg-slate-100 text-slate-700"
      }`}
    >
      {stage}
    </span>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h2 className="font-bold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </section>
    </div>
  );
}

function FeedbackForm({ applicationId, onSubmitted }) {
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    const value = content.trim();

    if (value.length < 3 || value.length > 5000) {
      setError("Feedback must contain between 3 and 5,000 characters.");
      return;
    }

    setSaving(true);

    try {
      await api.post(`/applications/${applicationId}/feedback`, {
        content: value
      });

      setContent("");
      onSubmitted();
    } catch (err) {
      setError(getError(err, "Unable to submit feedback."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <label className="block text-sm font-semibold text-slate-700">
        Your interview feedback
      </label>

      <textarea
        required
        minLength={3}
        maxLength={5000}
        rows={5}
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder="Write your interview observations, candidate strengths, concerns, and recommendation..."
        className="hf-input w-full resize-y"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-400">
          {content.length}/5000 characters
        </span>

        <button
          type="submit"
          disabled={saving || content.trim().length < 3}
          className="hf-button-primary inline-flex items-center gap-2"
        >
          <Send size={15} />
          {saving ? "Submitting..." : "Submit feedback"}
        </button>
      </div>
    </form>
  );
}

function ApplicationDetails({ applicationId, onClose }) {
  const [application, setApplication] = useState(null);
  const [history, setHistory] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        applicationResponse,
        historyResponse,
        assignmentResponse
      ] = await Promise.all([
        api.get(`/applications/${applicationId}`),
        api.get(`/applications/${applicationId}/history`),
        api.get(`/applications/${applicationId}/assignments`)
      ]);

      setApplication(applicationResponse.data.data.application);
      setHistory(historyResponse.data.data.history || []);
      setAssignments(assignmentResponse.data.data.assignments || []);
    } catch (err) {
      setError(getError(err, "Unable to load application details."));
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  return (
    <Modal title="Assigned application details" onClose={onClose}>
      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading application details...
        </div>
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : application ? (
        <div className="space-y-7">
          <section className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {application.candidate_name}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {application.candidate_email}
              </p>
              <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                <BriefcaseBusiness size={16} />
                {application.job_title}
              </p>
              <p className="ml-6 text-xs text-slate-500">
                {application.job_department}
              </p>
            </div>
            <StageBadge stage={application.stage} />
          </section>

          <section className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Application source</p>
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
          </section>

          <section>
            <h4 className="mb-2 font-bold text-slate-900">Candidate notes</h4>
            <p className="whitespace-pre-wrap rounded-lg border border-slate-200 p-3 text-sm leading-6 text-slate-700">
              {application.notes || "No candidate notes have been added."}
            </p>
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2">
              <Users size={18} className="text-slate-500" />
              <h4 className="font-bold text-slate-900">
                Assigned interviewers
              </h4>
            </div>

            {assignments.length ? (
              <div className="space-y-2">
                {assignments.map((person) => (
                  <div
                    key={person.id}
                    className="rounded-lg border border-slate-200 p-3"
                  >
                    <p className="text-sm font-semibold text-slate-800">
                      {person.name}
                    </p>
                    <p className="text-xs text-slate-500">{person.email}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Assigned {formatDate(person.assigned_at)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No assignment information available.
              </p>
            )}
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2">
              <History size={18} className="text-slate-500" />
              <h4 className="font-bold text-slate-900">
                Application history
              </h4>
            </div>

            {history.length ? (
              <div className="space-y-4">
                {history.map((event) => (
                  <div key={event.id} className="flex gap-3">
                    <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800">
                        {String(event.event_type || "").replaceAll("_", " ")}
                      </p>

                      {event.old_stage && event.new_stage && (
                        <p className="mt-1 text-xs text-slate-600">
                          {event.old_stage} → {event.new_stage}
                        </p>
                      )}

                      <p className="mt-1 text-xs text-slate-500">
                        {event.actor_name || "System"} ·{" "}
                        {formatDateTime(event.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No history is available.
              </p>
            )}
          </section>

          <section className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
            <div className="mb-3 flex items-center gap-2">
              <MessageSquare size={18} className="text-blue-700" />
              <h4 className="font-bold text-slate-900">
                Submit interview feedback
              </h4>
            </div>

            {notice && (
              <div className="mb-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                <CheckCircle2 size={16} />
                {notice}
              </div>
            )}

            <FeedbackForm
              applicationId={applicationId}
              onSubmitted={() => {
                setNotice("Your feedback was submitted successfully.");
              }}
            />
          </section>
        </div>
      ) : null}
    </Modal>
  );
}

export default function AssignedApplications() {
  const [applications, setApplications] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    limit: 10
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detailsId, setDetailsId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/applications", {
        params: {
          search: search || undefined,
          stage: stage || undefined,
          sortBy: "updatedAt",
          order: "desc",
          page,
          limit: 10
        }
      });

      const result = response.data.data;

      setApplications(result.applications || []);
      setPagination({
        total: result.total || 0,
        totalPages: Math.max(result.totalPages || 1, 1),
        limit: result.limit || 10
      });
    } catch (err) {
      setError(getError(err, "Unable to load your assigned applications."));
    } finally {
      setLoading(false);
    }
  }, [search, stage, page]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setStage("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Assigned Applications
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review candidates assigned to you and submit interview feedback.
          </p>
        </div>

        <button
          type="button"
          onClick={loadApplications}
          disabled={loading}
          className="hf-button-secondary inline-flex items-center gap-2"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <section className="hf-card">
        <div className="grid gap-3 md:grid-cols-[1fr_240px_auto]">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search candidate name or email..."
              className="hf-input w-full pl-10"
            />
          </div>

          <select
            value={stage}
            onChange={(event) => {
              setStage(event.target.value);
              setPage(1);
            }}
            className="hf-input w-full"
          >
            <option value="">All stages</option>
            {STAGES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={resetFilters}
            className="hf-button-secondary"
          >
            Clear filters
          </button>
        </div>
      </section>

      <section className="hf-card overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-slate-900">My assigned candidates</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {pagination.total} application(s) assigned to you
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Candidate</th>
                <th className="px-4 py-3">Job opening</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3">Applied</th>
                <th className="px-4 py-3">Last updated</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-14 text-center text-sm text-slate-500">
                    Loading assigned applications...
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-14 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="mb-3 rounded-full bg-slate-100 p-3 text-slate-400">
                        <BriefcaseBusiness size={22} />
                      </div>
                      <p className="font-semibold text-slate-800">
                        No assigned applications found
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Applications assigned to you will appear here.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                applications.map((application) => (
                  <tr key={application.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-900">
                        {application.candidate_name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {application.candidate_email}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="text-sm font-medium text-slate-800">
                        {application.job_title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {application.job_department}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <StageBadge stage={application.stage} />
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {formatDate(application.applied_at)}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {formatDate(application.updated_at)}
                    </td>

                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => setDetailsId(application.id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Eye size={15} />
                        View & feedback
                      </button>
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

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-xs font-semibold text-slate-600">
              Page {page} of {pagination.totalPages}
            </span>

            <button
              type="button"
              disabled={page >= pagination.totalPages || loading}
              onClick={() =>
                setPage((value) =>
                  Math.min(pagination.totalPages, value + 1)
                )
              }
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {detailsId && (
        <ApplicationDetails
          applicationId={detailsId}
          onClose={() => setDetailsId(null)}
        />
      )}
    </div>
  );
}
