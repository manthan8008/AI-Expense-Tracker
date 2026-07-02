import { Download } from "lucide-react";
import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";

export function ReportsPage() {
  const now = new Date();
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [year, setYear] = useState(String(now.getFullYear()));

  async function download(format: "csv" | "pdf") {
    const token = localStorage.getItem("finpilot_token");
    const response = await fetch(`${API_URL}/reports/spending?month=${month}&year=${year}&format=${format}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `spending-report.${format}`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="glass rounded-2xl p-5">
      <h2 className="text-lg font-bold">Reports</h2>
      <p className="mt-2 text-sm text-slate-500">Generate monthly reports, category summaries, and spending exports.</p>
      <div className="mt-6 grid gap-3 md:grid-cols-4">
        <input className="input" type="number" min="1" max="12" value={month} onChange={(e) => setMonth(e.target.value)} />
        <input className="input" type="number" value={year} onChange={(e) => setYear(e.target.value)} />
        <button className="btn-secondary" type="button" onClick={() => download("csv")}><Download size={16} /> CSV</button>
        <button className="btn-primary" type="button" onClick={() => download("pdf")}><Download size={16} /> PDF</button>
      </div>
    </section>
  );
}
