import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Loading } from "../../components/Loading";
import { api, money } from "../../lib/api";
import { useAuth } from "../auth/AuthContext";

type DashboardData = {
  totalSpending: number;
  monthlySpending: number;
  budgetProgress: { total: number; used: number; remaining: number; percentUsed: number };
  categoryBreakdown: { category: string; amount: number }[];
  monthlyTrend: { month: string; amount: number }[];
  recentExpenses: { id: string; title: string; amount: number; category: string; date: string }[];
};

const colors = ["#0284c7", "#14b8a6", "#f59e0b", "#e11d48", "#8b5cf6", "#22c55e", "#f97316", "#64748b"];

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api<{ totalSpending: number; monthlySpending: number; budgetProgress: DashboardData["budgetProgress"]; categoryBreakdown: DashboardData["categoryBreakdown"]; monthlyTrend: DashboardData["monthlyTrend"]; recentExpenses: DashboardData["recentExpenses"] }>("/dashboard").then(setData);
  }, []);

  if (!data) return <Loading />;

  const cards = [
    ["Total spending", data.totalSpending],
    ["This month", data.monthlySpending],
    ["Budget remaining", data.budgetProgress.remaining]
  ];

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        {cards.map(([label, value]) => (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-5" key={label}>
            <p className="label">{label}</p>
            <p className="mt-3 text-3xl font-bold">{money(Number(value), user?.currency)}</p>
          </motion.div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="glass rounded-2xl p-5">
          <h2 className="font-bold">Monthly trend</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="amount" stroke="#0284c7" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <h2 className="font-bold">Category breakdown</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.categoryBreakdown} dataKey="amount" nameKey="category" innerRadius={54} outerRadius={100}>
                  {data.categoryBreakdown.map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="glass rounded-2xl p-5">
          <h2 className="font-bold">Budget progress</h2>
          <div className="mt-5 h-3 rounded-full bg-slate-200 dark:bg-white/10">
            <div className="h-3 rounded-full bg-sky-500" style={{ width: `${Math.min(100, data.budgetProgress.percentUsed)}%` }} />
          </div>
          <p className="mt-3 text-sm text-slate-500">{Math.round(data.budgetProgress.percentUsed)}% used</p>
        </div>
        <div className="glass rounded-2xl p-5">
          <h2 className="font-bold">Category comparison</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.categoryBreakdown}>
                <XAxis dataKey="category" hide />
                <YAxis />
                <Tooltip />
                <Bar dataKey="amount" fill="#14b8a6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="glass rounded-2xl p-5">
        <h2 className="font-bold">Recent expenses</h2>
        <div className="mt-4 divide-y divide-slate-200 dark:divide-white/10">
          {data.recentExpenses.map((expense) => (
            <div className="flex items-center justify-between py-3" key={expense.id}>
              <div>
                <p className="font-semibold">{expense.title}</p>
                <p className="text-xs text-slate-500">{expense.category}</p>
              </div>
              <p className="font-bold">{money(expense.amount, user?.currency)}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
