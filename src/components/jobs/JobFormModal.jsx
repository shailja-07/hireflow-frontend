
import { useEffect, useState } from "react";
import { LoaderCircle, X } from "lucide-react";

const EMPTY_FORM = {
  title: "",
  department: "",
  description: "",
  status: "OPEN",
};

export default function JobFormModal({
  open,
  job,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const isEditing = Boolean(job);

  useEffect(() => {
    if (!open) return;

    setForm(
      job
        ? {
            title: job.title || "",
            department: job.department || "",
            description: job.description || "",
            status: job.status || "OPEN",
          }
        : EMPTY_FORM
    );

    setErrors({});
    setSubmitError("");
  }, [open, job]);

  if (!open) return null;

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: "",
    }));
  };

  const validate = () => {
    const nextErrors = {};

    if (form.title.trim().length < 2) {
      nextErrors.title = "Job title must contain at least 2 characters.";
    } else if (form.title.trim().length > 200) {
      nextErrors.title = "Job title cannot exceed 200 characters.";
    }

    if (form.department.trim().length < 2) {
      nextErrors.department =
        "Department must contain at least 2 characters.";
    } else if (form.department.trim().length > 120) {
      nextErrors.department =
        "Department cannot exceed 120 characters.";
    }

    if (form.description.trim().length < 10) {
      nextErrors.description =
        "Description must contain at least 10 characters.";
    }

    if (
      isEditing &&
      !["OPEN", "CLOSED"].includes(form.status)
    ) {
      nextErrors.status = "Select a valid job status.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitError("");

    if (!validate()) return;

    setSaving(true);

    try {
      const payload = {
        title: form.title.trim(),
        department: form.department.trim(),
        description: form.description.trim(),
      };

      if (isEditing) {
        payload.status = form.status;
      }

      await onSave(payload);
      onClose();
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
        error.message ||
        "Unable to save the job."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-form-title"
        className="my-auto w-full max-w-3xl overflow-hidden rounded-xl border border-border bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between border-b border-border px-6 py-5">
          <div>
            <h2
              id="job-form-title"
              className="text-lg font-semibold text-slate-900"
            >
              {isEditing ? "Edit job requisition" : "Create job requisition"}
            </h2>

            <p className="mt-1 text-sm text-secondary-text">
              {isEditing
                ? "Update the job details and its current status."
                : "Add the role details to create a new job opening."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
            className="rounded-lg border border-border p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <X size={18} />
          </button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">

            {submitError && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {submitError}
              </div>
            )}

            <div>
              <label htmlFor="job-title" className="hf-label">
                Job title <span className="text-red-500">*</span>
              </label>

              <input
                id="job-title"
                type="text"
                maxLength={200}
                autoFocus
                value={form.title}
                onChange={(event) =>
                  updateField("title", event.target.value)
                }
                placeholder="e.g. Senior Backend Engineer"
                className={`hf-input ${
                  errors.title ? "border-red-500" : ""
                }`}
              />

              {errors.title && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.title}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="job-department" className="hf-label">
                Department <span className="text-red-500">*</span>
              </label>

              <input
                id="job-department"
                type="text"
                maxLength={120}
                value={form.department}
                onChange={(event) =>
                  updateField("department", event.target.value)
                }
                placeholder="e.g. Engineering"
                className={`hf-input ${
                  errors.department ? "border-red-500" : ""
                }`}
              />

              {errors.department && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.department}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="job-description" className="hf-label">
                Role description <span className="text-red-500">*</span>
              </label>

              <textarea
                id="job-description"
                rows={7}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Describe the role, responsibilities and expectations..."
                className={`hf-input min-h-36 resize-y ${
                  errors.description ? "border-red-500" : ""
                }`}
              />

              <div className="mt-1 flex items-center justify-between">
                {errors.description ? (
                  <p className="text-xs text-red-600">
                    {errors.description}
                  </p>
                ) : (
                  <p className="text-xs text-secondary-text">
                    Minimum 10 characters.
                  </p>
                )}

                <span className="text-xs text-secondary-text">
                  {form.description.length} characters
                </span>
              </div>
            </div>

            {isEditing && (
              <div>
                <label htmlFor="job-status" className="hf-label">
                  Job status
                </label>

                <select
                  id="job-status"
                  value={form.status}
                  onChange={(event) =>
                    updateField("status", event.target.value)
                  }
                  className="hf-input"
                >
                  <option value="OPEN">Open</option>
                  <option value="CLOSED">Closed</option>
                </select>

                {errors.status && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.status}
                  </p>
                )}
              </div>
            )}

            <div className="rounded-lg bg-slate-50 p-3 text-xs leading-5 text-secondary-text">
              Required fields are marked with an asterisk. Archived jobs
              are managed separately from their open or closed status.
            </div>
          </div>

          <footer className="flex flex-col-reverse gap-3 border-t border-border bg-slate-50/70 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-secondary-text">
              * Required fields
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="hf-button-secondary"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="hf-button-primary min-w-32"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Saving...
                  </>
                ) : isEditing ? (
                  "Save changes"
                ) : (
                  "Create job"
                )}
              </button>
            </div>
          </footer>
        </form>
      </section>
    </div>
  );
}
