import { motion } from "framer-motion";
import { Bot, Loader2 } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export function LoginPage() {
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  async function startDemo() {
    setBusy(true);
    await demoLogin();
    navigate("/");
  }

  return (
    <main className="grid min-h-screen place-items-center p-4 text-slate-900 dark:text-white">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid w-full max-w-5xl gap-6 md:grid-cols-[1.1fr_0.9fr]"
      >
        <div className="glass rounded-2xl p-8">
          <div className="mb-8 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950">
              <Bot />
            </div>
            <div>
              <h1 className="text-3xl font-bold">FinPilot</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                AI-powered personal finance
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {["Spending insights", "Budget alerts", "Receipt OCR"].map(
              (item) => (
                <div
                  className="rounded-xl border border-white/60 bg-white/50 p-4 text-sm font-semibold dark:border-white/10 dark:bg-white/5"
                  key={item}
                >
                  {item}
                </div>
              ),
            )}
          </div>
        </div>
        <form onSubmit={submit} className="glass rounded-2xl p-8">
          <h2 className="text-2xl font-bold">Sign in</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Use the demo account or your own workspace.
          </p>
          <div className="mt-6 space-y-4">
            <label className="block">
              <span className="label">Email</span>
              <input
                className="input mt-1"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label className="block">
              <span className="label">Password</span>
              <input
                className="input mt-1"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            {error && (
              <p className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-600">
                {error}
              </p>
            )}
            <button className="btn-primary w-full" disabled={busy}>
              {busy && <Loader2 className="animate-spin" size={16} />}
              Sign in
            </button>
            <button
              type="button"
              className="btn-secondary w-full"
              onClick={startDemo}
              disabled={busy}
            >
              Try demo account
            </button>
            <p className="text-center text-sm text-slate-500">
              New here?{" "}
              <Link className="font-semibold text-sky-600" to="/register">
                Create account
              </Link>
            </p>
          </div>
        </form>
      </motion.section>
    </main>
  );
}
