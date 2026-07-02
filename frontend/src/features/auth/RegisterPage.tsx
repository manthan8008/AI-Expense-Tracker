import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", currency: "INR" });
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    }
  }

  return (
    <main className="grid min-h-screen place-items-center p-4 text-slate-900 dark:text-white">
      <form onSubmit={submit} className="glass w-full max-w-md rounded-2xl p-8">
        <h1 className="text-2xl font-bold">Create your FinPilot account</h1>
        <div className="mt-6 space-y-4">
          {(["name", "email", "password", "currency"] as const).map((field) => (
            <label className="block" key={field}>
              <span className="label">{field}</span>
              <input
                className="input mt-1"
                type={field === "password" ? "password" : "text"}
                value={form[field]}
                onChange={(event) => setForm((value) => ({ ...value, [field]: event.target.value }))}
              />
            </label>
          ))}
          {error && <p className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-600">{error}</p>}
          <button className="btn-primary w-full">Create account</button>
          <p className="text-center text-sm text-slate-500">
            Already registered? <Link className="font-semibold text-sky-600" to="/login">Sign in</Link>
          </p>
        </div>
      </form>
    </main>
  );
}
