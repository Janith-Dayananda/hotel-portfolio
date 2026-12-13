import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { api, errMsg } from "@/lib/client-api";
import { Field, Icon, Spinner } from "./ui";

const POINTS = [
  ["content", "Edit every section of the website"],
  ["chart", "Prices, plans and numbers in one place"],
  ["image", "Upload screenshots, logos and photos"],
];

export function LoginForm({ dbReady, brandName = "Hotel PMS" }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api("/api/auth/login", { body: { email, password } });
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(errMsg(err));
      setShake((n) => n + 1);
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-[#0b1437] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-blue-600/40 blur-[110px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-20 h-[380px] w-[380px] rounded-full bg-sky-500/20 blur-[110px]" />
        <div className="relative flex items-center gap-3">
          <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-xl">🏨</span>
          <span className="max-w-[15ch] truncate text-xl font-semibold">{brandName}</span>
        </div>
        <div className="relative max-w-md">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight">Run your website from one dashboard.</h1>
          <p className="mt-4 text-blue-100/70">Everything visitors see is managed here. Changes go live the moment you save.</p>
          <ul className="mt-10 space-y-4">
            {POINTS.map(([icon, text]) => (
              <li key={text} className="flex items-center gap-3 text-sm text-blue-50">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-sky-300">
                  <Icon name={icon} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-blue-200/50">Website content management</p>
      </aside>

      <main className="flex items-center justify-center bg-slate-50 p-6">
        <motion.div
          key={shake}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0, x: shake ? [0, -10, 10, -6, 6, 0] : 0 }}
          transition={{ duration: shake ? 0.4 : 0.5 }}
          className="w-full max-w-[400px]"
        >
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-lg shadow-sm">🏨</span>
            <span className="text-lg font-semibold text-slate-900">{brandName} Admin CMS</span>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Welcome back</h2>
          <p className="mt-1 text-sm text-slate-500">Sign in to manage the website.</p>

          {!dbReady && (
            <p role="alert" className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              The database is not configured. Ask the project administrator to verify the existing portfolio database configuration.
            </p>
          )}

          <form onSubmit={submit} className="mt-6 flex flex-col gap-4" noValidate>
            <Field label="Email" htmlFor="email">
              <input id="email" type="email" autoComplete="username" required className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Password" htmlFor="password">
              <input id="password" type="password" autoComplete="current-password" required className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                {error}
              </p>
            )}
            <button type="submit" className="btn-admin !h-11" disabled={busy || !dbReady}>
              {busy ? (
                <>
                  <Spinner /> Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>
          <a href="/" className="mt-8 inline-block text-sm font-medium text-slate-500 hover:text-blue-700">
            ← Back to website
          </a>
        </motion.div>
      </main>
    </div>
  );
}
