import { useState } from "react";
import { ArrowLeft, ArrowRight, Mail, MailCheck, ShipWheel } from "lucide-react";
import { Link, useLocation } from "react-router";
import { requestPasswordReset } from "../lib/api";

const ForgotPasswordPage = () => {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setResult(null);
    setIsPending(true);

    try {
      setResult(await requestPasswordReset(email.trim()));
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          "We couldn’t send reset instructions. Please try again."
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
          {result ? <MailCheck className="h-7 w-7 text-violet-300" /> : <ShipWheel className="h-7 w-7 text-violet-300" />}
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight">
          {result ? "Check your inbox" : "Forgot your password?"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          {result
            ? result.message
            : "Enter the email address on your account and we’ll send you a link to reset your password."}
        </p>

        {error && (
          <div role="alert" className="mt-6 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {!result ? (
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label htmlFor="reset-email" className="mb-2 block text-sm font-medium text-slate-200">
                Email address
              </label>
              <div className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#19192b] px-4 transition focus-within:border-violet-400/70 focus-within:ring-4 focus-within:ring-violet-500/10">
                <Mail className="h-5 w-5 shrink-0 text-slate-500 group-focus-within:text-violet-400" />
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  placeholder="hello@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isPending}
              className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-violet-500 to-indigo-500 px-4 text-sm font-bold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {isPending ? "Sending link..." : "Send reset link"}
              {!isPending && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
            </button>
          </form>
        ) : (
          <div className="mt-7 space-y-4">
            {result.resetUrl && (
              <a
                href={result.resetUrl}
                className="flex h-12 items-center justify-center rounded-xl bg-violet-600 px-4 text-sm font-bold text-white transition hover:bg-violet-500"
              >
                Continue to reset password
              </a>
            )}
            <button
              type="button"
              onClick={() => setResult(null)}
              className="w-full rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-white/20 hover:text-white"
            >
              Try another email
            </button>
          </div>
        )}
      </section>
    </main>
  );
};

export default ForgotPasswordPage;
