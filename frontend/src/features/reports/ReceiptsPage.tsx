import { Upload } from "lucide-react";
import { FormEvent, useState } from "react";
import { api, money } from "../../lib/api";
import type { Expense } from "../../lib/types";
import { useAuth } from "../auth/AuthContext";

export function ReceiptsPage() {
  const { user } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [expense, setExpense] = useState<Expense | null>(null);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!file) return;
    const form = new FormData();
    form.append("receipt", file);
    const data = await api<{ expense: Expense | null }>("/receipts/scan", { method: "POST", body: form });
    setExpense(data.expense);
    setMessage(data.expense ? "Receipt scanned and expense created." : "Receipt scanned. Add amount manually if OCR could not detect it.");
  }

  return (
    <section className="glass rounded-2xl p-5">
      <h2 className="text-lg font-bold">Receipt scanner</h2>
      <p className="mt-2 text-sm text-slate-500">Upload PNG, JPG, or PDF receipts. OCR is provider-based for easy replacement.</p>
      <form onSubmit={submit} className="mt-6 flex flex-col gap-3 md:flex-row">
        <input className="input" type="file" accept="image/png,image/jpeg,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <button className="btn-primary" disabled={!file}><Upload size={16} /> Scan</button>
      </form>
      {message && <p className="mt-4 rounded-xl bg-sky-500/10 p-4 text-sm text-sky-700 dark:text-sky-300">{message}</p>}
      {expense && (
        <div className="mt-4 rounded-xl border border-slate-200 p-4 dark:border-white/10">
          <p className="font-bold">{expense.title}</p>
          <p className="text-sm text-slate-500">{expense.category} | {money(expense.amount, user?.currency)}</p>
        </div>
      )}
    </section>
  );
}
