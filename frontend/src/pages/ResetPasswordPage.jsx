import { useState } from "react";
import { ArrowLeft, LockKeyhole, ShipWheel } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { resetPassword } from "../lib/api";

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsPending(true);
    try {
      await resetPassword({ token, password });
      setIsComplete(true);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          "We couldn’t reset your password. Request a new link and try again."
      );
    } finally {
      setIsPending(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080816] px-4 py-10 text-white">
      <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-violet-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-cyan-500/15 blur-[120px]" />

      <section className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-white/10 bg-[#111120]/95 p-7 shadow-2xl shadow-black/40 sm:p-10">
        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-violet-500 via-fuchsia-400 to-cyan-400" />
        <Link to="/login" className="mb-9 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to sign in
        </Link>

        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/25 bg-violet-500/10">
          <ShipWheel className="h-7 w-7 text-violet-300" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          {isComplete ? "Password updated" : "Create a new password"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          {isComplete
            ? "Your password has been changed. Sign in with your new password."
            : "Choose a new password with at least 6 characters."}
        </p>

        {error && (
          <div role="alert" className="mt-6 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {isComplete ? (
          <Link
            to="/login"
            className="mt-7 flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 via-violet-500 to-indigo-500 px-4 text-sm font-bold text-white transition hover:-translate-y-0.5"
          >
            Go to sign in
          </Link>
        ) : !token ? (
          <Link to="/forgot-password" className="mt-7 inline-flex font-semibold text-violet-300 hover:text-cyan-300">
            Request a new reset link
          </Link>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label htmlFor="new-password" className="mb-2 block text-sm font-medium text-slate-200">
                New password
              </label>
              <div className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#19192b] px-4 transition focus-within:border-violet-400/70 focus-within:ring-4 focus-within:ring-violet-500/10">
                <LockKeyhole className="h-5 w-5 shrink-0 text-slate-500 group-focus-within:text-violet-400" />
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  maxLength={72}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 6 characters"
                  className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                />
              </div>
            </div>
            <div>
              <label htmlFor="confirm-password" className="mb-2 block text-sm font-medium text-slate-200">
                Confirm new password
              </label>
              <div className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#19192b] px-4 transition focus-within:border-violet-400/70 focus-within:ring-4 focus-within:ring-violet-500/10">
                <LockKeyhole className="h-5 w-5 shrink-0 text-slate-500 group-focus-within:text-violet-400" />
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  maxLength={72}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Re-enter your password"
                  className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isPending}
              className="h-12 w-full rounded-xl bg-gradient-to-r from-violet-600 via-violet-500 to-indigo-500 px-4 text-sm font-bold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {isPending ? "Updating password..." : "Update password"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
};

export default ResetPasswordPage;
