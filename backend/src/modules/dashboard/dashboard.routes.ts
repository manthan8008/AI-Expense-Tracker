import { Router } from "express";
import { prisma } from "../../config/prisma.js";
import { authMiddleware, currentUser } from "../../middleware/auth.js";
import { currentMonth, monthWindow } from "../../utils/dates.js";
import { asyncHandler } from "../../utils/http.js";
import { roundMoney, toNumber } from "../../utils/money.js";

export const dashboardRouter = Router();
dashboardRouter.use(authMiddleware);

dashboardRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const { month, year } = currentMonth();
    const { start, end } = monthWindow(month, year);
    const expenses = await prisma.expense.findMany({ where: { userId: auth.id }, orderBy: { date: "desc" } });
    const budgets = await prisma.budget.findMany({ where: { userId: auth.id, month, year } });
    const thisMonth = expenses.filter((expense) => expense.date >= start && expense.date < end);
    const totalSpending = roundMoney(expenses.reduce((sum, expense) => sum + toNumber(expense.amount), 0));
    const monthlySpending = roundMoney(thisMonth.reduce((sum, expense) => sum + toNumber(expense.amount), 0));
    const categoryMap = new Map<string, number>();
    const monthlyMap = new Map<string, number>();

    for (const expense of expenses) {
      const amount = toNumber(expense.amount);
      categoryMap.set(expense.category, roundMoney((categoryMap.get(expense.category) ?? 0) + amount));
      const key = `${expense.date.getFullYear()}-${String(expense.date.getMonth() + 1).padStart(2, "0")}`;
      monthlyMap.set(key, roundMoney((monthlyMap.get(key) ?? 0) + amount));
    }

    const budgetTotal = budgets.reduce((sum, budget) => sum + toNumber(budget.amount), 0);
    const budgetUsedPercent = budgetTotal > 0 ? roundMoney((monthlySpending / budgetTotal) * 100) : 0;

    res.json({
      totalSpending,
      monthlySpending,
      budgetProgress: {
        total: roundMoney(budgetTotal),
        used: monthlySpending,
        remaining: roundMoney(budgetTotal - monthlySpending),
        percentUsed: budgetUsedPercent
      },
      categoryBreakdown: [...categoryMap.entries()].map(([category, amount]) => ({ category, amount })),
      monthlyTrend: [...monthlyMap.entries()].sort().slice(-12).map(([monthLabel, amount]) => ({ month: monthLabel, amount })),
      recentExpenses: expenses.slice(0, 8).map((expense) => ({ ...expense, amount: toNumber(expense.amount) }))
    });
  })
);
