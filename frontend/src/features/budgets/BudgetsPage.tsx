import { FormEvent, useEffect, useState } from "react";
import { api, categories, money } from "../../lib/api";
import type { Budget } from "../../lib/types";
import { useAuth } from "../auth/AuthContext";

export function BudgetsPage() {
  const { user } = useAuth();
  const now = new Date();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [form, setForm] = useState({ category: "FOOD", amount: "", month: String(now.getMonth() + 1), year: String(now.getFullYear()) });
  const load = () => api<{ budgets: Budget[] }>("/budgets").then((data) => setBudgets(data.budgets));
  useEffect(() => void load(), []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    await api("/budgets", { method: "POST", body: JSON.stringify({ ...form, amount: Number(form.amount), month: Number(form.month), year: Number(form.year) }) });
    setForm({ ...form, amount: "" });
    load();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="glass grid gap-3 rounded-2xl p-5 md:grid-cols-5">
        <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
        <input className="input" type="number" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
        <input className="input" type="number" min="1" max="12" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} />
        <input className="input" type="number" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} />
        <button className="btn-primary">Save budget</button>
      </form>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {budgets.map((budget) => (
          <article className="glass rounded-2xl p-5" key={budget.id}>
            <div className="flex items-center justify-between">
              <h2 className="font-bold">{budget.category}</h2>
              <span className={`rounded-full px-2 py-1 text-xs font-bold ${budget.percentUsed > 100 ? "bg-rose-500/15 text-rose-600" : "bg-emerald-500/15 text-emerald-600"}`}>{Math.round(budget.percentUsed)}%</span>
            </div>
            <div className="mt-4 h-2 rounded-full bg-slate-200 dark:bg-white/10">
              <div className="h-2 rounded-full bg-teal-500" style={{ width: `${Math.min(100, budget.percentUsed)}%` }} />
            </div>
            <p className="mt-4 text-sm text-slate-500">Used {money(budget.used, user?.currency)} of {money(budget.amount, user?.currency)}</p>
            <p className="mt-1 font-semibold">Remaining {money(budget.remaining, user?.currency)}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
