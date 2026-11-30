
import { BriefcaseBusiness, CalendarDays, Users, X } from "lucide-react";

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function JobDetailsModal({ job, onClose, onEdit }) {
  if (!job) return null;

  const archived = Boolean(job.archived_at);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-details-title"
        className="my-auto w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between border-b border-border p-6">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  archived
                    ? "bg-slate-100 text-slate-600"
                    : job.status === "OPEN"
                      ? "bg-green-50 text-green-700"
                      : "bg-amber-50 text-amber-700"
                }`}
              >
                {archived ? "ARCHIVED" : job.status}
              </span>
            </div>

            <h2
              id="job-details-title"
              className="text-xl font-bold text-slate-900"
            >
              {job.title}
            </h2>

            <p className="mt-1 text-sm text-secondary-text">
              {job.department}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close job details"
            className="rounded-lg border border-border p-2 text-slate-500 hover:bg-slate-50"
          >
            <X size={18} />
          </button>
        </header>

        <div className="space-y-6 p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border p-4">
              <div className="flex items-center gap-2 text-secondary-text">
                <BriefcaseBusiness size={17} />

                <span className="text-xs font-medium">
                  Department
                </span>
              </div>

              <p className="mt-2 font-semibold text-slate-900">
                {job.department}
              </p>
            </div>

            <div className="rounded-lg border border-border p-4">
              <div className="flex items-center gap-2 text-secondary-text">
                <Users size={17} />

                <span className="text-xs font-medium">
                  Applications
                </span>
              </div>

              <p className="mt-2 font-semibold text-slate-900">
                {job.application_count ?? 0}
              </p>
            </div>

            <div className="rounded-lg border border-border p-4 sm:col-span-2">
              <div className="flex items-center gap-2 text-secondary-text">
                <CalendarDays size={17} />

                <span className="text-xs font-medium">
                  Created on
                </span>
              </div>

              <p className="mt-2 font-semibold text-slate-900">
                {formatDate(job.created_at)}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Role description
            </h3>

            <div className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm leading-7 text-slate-600">
              {job.description || "No description provided."}
            </div>
          </div>

          {archived && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
              This job is archived. Existing applications are retained.
            </div>
          )}
        </div>

        <footer className="flex justify-end gap-3 border-t border-border bg-slate-50/70 p-5">
          {!archived && (
            <button
              type="button"
              onClick={() => onEdit(job)}
              className="hf-button-primary"
            >
              Edit job
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="hf-button-secondary"
          >
            Close
          </button>
        </footer>
      </section>
    </div>
  );
}
