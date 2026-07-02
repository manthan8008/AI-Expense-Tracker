import { FormEvent, useState } from "react";
import { api } from "../../lib/api";
import type { User } from "../../lib/types";
import { useAuth } from "../auth/AuthContext";

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name ?? "", currency: user?.currency ?? "INR", monthlyIncome: String(user?.monthlyIncome ?? "") });
  const [saved, setSaved] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const data = await api<{ user: User }>("/profile", { method: "PUT", body: JSON.stringify({ ...form, monthlyIncome: Number(form.monthlyIncome) || null }) });
    setUser(data.user);
    setSaved(true);
  }

  return (
    <form onSubmit={submit} className="glass max-w-2xl rounded-2xl p-5">
      <h2 className="text-lg font-bold">Profile</h2>
      <div className="mt-6 space-y-4">
        <label className="block"><span className="label">Name</span><input className="input mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label className="block"><span className="label">Currency</span><input className="input mt-1" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })} /></label>
        <label className="block"><span className="label">Monthly income</span><input className="input mt-1" type="number" value={form.monthlyIncome} onChange={(e) => setForm({ ...form, monthlyIncome: e.target.value })} /></label>
        <button className="btn-primary">Save profile</button>
        {saved && <p className="text-sm text-emerald-600">Profile updated.</p>}
      </div>
    </form>
  );
}
