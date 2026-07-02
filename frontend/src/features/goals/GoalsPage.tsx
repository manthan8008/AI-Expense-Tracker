import { FormEvent, useEffect, useState } from "react";
import { api, money } from "../../lib/api";
import type { Goal } from "../../lib/types";
import { useAuth } from "../auth/AuthContext";

export function GoalsPage() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [form, setForm] = useState({ name: "", targetAmount: "", currentAmount: "", targetDate: "" });
  const load = () => api<{ goals: Goal[] }>("/goals").then((data) => setGoals(data.goals));
  useEffect(() => void load(), []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    await api("/goals", { method: "POST", body: JSON.stringify({ ...form, targetAmount: Number(form.targetAmount), currentAmount: Number(form.currentAmount || 0) }) });
    setForm({ name: "", targetAmount: "", currentAmount: "", targetDate: "" });
    load();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="glass grid gap-3 rounded-2xl p-5 md:grid-cols-5">
        <input className="input" placeholder="Goal name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="input" placeholder="Target" type="number" value={form.targetAmount} onChange={(e) => setForm({ ...form, targetAmount: e.target.value })} />
        <input className="input" placeholder="Saved" type="number" value={form.currentAmount} onChange={(e) => setForm({ ...form, currentAmount: e.target.value })} />
        <input className="input" type="date" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} />
        <button className="btn-primary">Add goal</button>
      </form>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {goals.map((goal) => (
          <article className="glass rounded-2xl p-5" key={goal.id}>
            <h2 className="font-bold">{goal.name}</h2>
            <div className="mt-4 h-2 rounded-full bg-slate-200 dark:bg-white/10">
              <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${Math.min(100, goal.percentComplete)}%` }} />
            </div>
            <p className="mt-4 text-sm text-slate-500">{money(goal.currentAmount, user?.currency)} saved of {money(goal.targetAmount, user?.currency)}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
