import { Plus, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { EmptyState } from "../../components/EmptyState";
import { api, categories, money } from "../../lib/api";
import type { Expense } from "../../lib/types";
import { useAuth } from "../auth/AuthContext";

export function ExpensesPage() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [form, setForm] = useState({ title: "", amount: "", category: "FOOD", date: new Date().toISOString().slice(0, 10), notes: "" });

  const load = () => api<{ expenses: Expense[] }>("/expenses").then((data) => setExpenses(data.expenses));
  useEffect(() => void load(), []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    await api("/expenses", { method: "POST", body: JSON.stringify({ ...form, amount: Number(form.amount) }) });
    setForm({ title: "", amount: "", category: "FOOD", date: new Date().toISOString().slice(0, 10), notes: "" });
    load();
  }

  async function remove(id: string) {
    await api(`/expenses/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
      <form onSubmit={submit} className="glass rounded-2xl p-5">
        <h2 className="text-lg font-bold">Add expense</h2>
        <div className="mt-4 space-y-3">
          <input className="input" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <input className="input" placeholder="Amount" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
          <input className="input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <textarea className="input" placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <button className="btn-primary w-full"><Plus size={16} /> Add expense</button>
        </div>
      </form>
      <section className="glass rounded-2xl p-5">
        <h2 className="text-lg font-bold">Expenses</h2>
        {expenses.length === 0 ? <div className="mt-4"><EmptyState title="No expenses yet" description="Add your first transaction to unlock insights." /></div> : null}
        <div className="mt-4 divide-y divide-slate-200 dark:divide-white/10">
          {expenses.map((expense) => (
            <div className="flex items-center justify-between gap-4 py-3" key={expense.id}>
              <div>
                <p className="font-semibold">{expense.title}</p>
                <p className="text-xs text-slate-500">{expense.category} | {new Date(expense.date).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-3">
                <p className="font-bold">{money(expense.amount, user?.currency)}</p>
                <button className="btn-secondary h-9 w-9 px-0" onClick={() => remove(expense.id)} aria-label="Delete expense"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
