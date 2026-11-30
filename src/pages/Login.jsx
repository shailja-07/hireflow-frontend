
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import {
  ArrowRight,
  BriefcaseBusiness,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from "lucide-react";

import { useAuth } from "../context/useAuth";

export default function Login() {
  const { user, loading, login } = useAuth();

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Checking session...
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to sign in. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2">

      <section className="hidden flex-col justify-between bg-sidebar p-12 text-white lg:flex">

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary">
            <BriefcaseBusiness size={24} />
          </div>

          <span className="text-2xl font-bold">
            HireFlow
          </span>
        </div>

        <div className="max-w-lg">
          <div className="mb-5 inline-flex rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-2 text-xs font-semibold text-blue-300">
            ENTERPRISE RECRUITMENT PLATFORM
          </div>

          <h1 className="text-5xl font-bold leading-tight tracking-tight">
            Find the right talent.
            <span className="mt-2 block text-blue-400">
              Build great teams.
            </span>
          </h1>

          <p className="mt-6 text-base leading-7 text-slate-400">
            Manage jobs, candidates, interviews and your complete
            recruitment pipeline from one intelligent workspace.
          </p>
        </div>

        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} HireFlow. All rights reserved.
        </p>
      </section>

      <section className="flex items-center justify-center px-6 py-12">

        <div className="w-full max-w-[420px]">

          <div className="mb-9 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
              <BriefcaseBusiness size={22} />
            </div>

            <span className="text-xl font-bold">
              HireFlow
            </span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h2>

            <p className="mt-2 text-sm text-secondary-text">
              Sign in to access your recruitment workspace.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="hf-label" htmlFor="email">
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  className="hf-input pl-10"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="hf-label" htmlFor="password">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className="hf-input px-10"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="hf-button-primary w-full py-3"
            >
              {submitting ? "Signing in..." : "Sign in"}

              {!submitting && <ArrowRight size={17} />}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-slate-400">
            Secure authentication powered by HireFlow.
          </p>
        </div>
      </section>
    </main>
  );
}
