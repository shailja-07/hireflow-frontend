
import {
  UserCircle,
  Mail,
  ShieldCheck,
  CalendarDays,
  Clock3,
  BriefcaseBusiness,
  KeyRound,
  CheckCircle2,
  Building2,
} from "lucide-react";

import { useAuth } from "../context/useAuth";

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function DetailCard({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
        <Icon size={19} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || "Not available"}
        </p>
      </div>
    </div>
  );
}

export default function Profile() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const isRecruiter = user.role === "RECRUITER";

  const initials = (user.name || user.email || "U")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
          Account Settings
        </p>

        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          My Profile
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          View your personal information and account details.
        </p>
      </div>

      {/* Profile Header */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="h-28 bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600" />

        <div className="px-6 pb-6">

          <div className="-mt-11 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

            <div className="flex items-end gap-4">

              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-blue-100 text-3xl font-bold text-blue-700 shadow-sm">
                {initials}
              </div>

              <div className="pb-1">
                <h3 className="text-xl font-bold text-slate-900">
                  {user.name}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {user.email}
                </p>
              </div>

            </div>

            <div className="flex items-center gap-2 self-start rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700 sm:self-auto">
              <CheckCircle2 size={15} />
              Active Account
            </div>

          </div>

          <div className="mt-6 flex flex-wrap gap-2">

            <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              {isRecruiter ? "Recruiter" : "Interviewer"}
            </span>

            <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
              HireFlow Member
            </span>

          </div>

        </div>
      </section>

      {/* Personal Information */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <UserCircle size={21} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              Personal Information
            </h3>

            <p className="text-xs text-slate-500">
              Your registered account information.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          <DetailCard
            icon={UserCircle}
            label="Full Name"
            value={user.name}
          />

          <DetailCard
            icon={Mail}
            label="Email Address"
            value={user.email}
          />

          <DetailCard
            icon={BriefcaseBusiness}
            label="Account Role"
            value={isRecruiter ? "Recruiter" : "Interviewer"}
          />

          <DetailCard
            icon={ShieldCheck}
            label="Account Status"
            value={user.is_active === false ? "Inactive" : "Active"}
          />

        </div>

      </section>

      {/* Account Information */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
            <Building2 size={21} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              Account Information
            </h3>

            <p className="text-xs text-slate-500">
              Information about your HireFlow account.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          <DetailCard
            icon={CalendarDays}
            label="Member Since"
            value={formatDate(user.created_at)}
          />

          <DetailCard
            icon={Clock3}
            label="Last Profile Update"
            value={formatDate(user.updated_at)}
          />

        </div>

      </section>

      {/* Security Information */}
      <section className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5 sm:p-6">

        <div className="flex items-start gap-4">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
            <KeyRound size={21} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              Account Security
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Your HireFlow account is protected through
              secure authentication and HTTP-only session cookies.
              Your account credentials are managed by your
              organization's administrator.
            </p>

            <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-green-700">
              <ShieldCheck size={16} />
              Protected account
            </div>
          </div>

        </div>

      </section>

      {/* Account Management Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">

        <p className="text-sm font-semibold text-amber-900">
          Need to update your account details?
        </p>

        <p className="mt-1 text-xs leading-5 text-amber-800">
          Contact your organization administrator to request
          changes to your registered name, email address or
          account role.
        </p>

      </div>

    </div>
  );
}
