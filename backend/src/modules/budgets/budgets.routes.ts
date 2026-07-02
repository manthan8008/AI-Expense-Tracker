import { Router } from "express";
import { prisma } from "../../config/prisma.js";
import { authMiddleware, currentUser } from "../../middleware/auth.js";
import { monthWindow } from "../../utils/dates.js";
import { asyncHandler, HttpError, requireId } from "../../utils/http.js";
import { toNumber } from "../../utils/money.js";
import { budgetSchema } from "../../utils/validation.js";
import { createBudgetWarning } from "../notifications/notification.service.js";

export const budgetsRouter = Router();
budgetsRouter.use(authMiddleware);

async function formatBudget(userId: string, budget: Awaited<ReturnType<typeof prisma.budget.findMany>>[number]) {
  const { start, end } = monthWindow(budget.month, budget.year);
  const expenses = await prisma.expense.findMany({
    where: { userId, category: budget.category, date: { gte: start, lt: end } }
  });
  const used = expenses.reduce((sum, expense) => sum + toNumber(expense.amount), 0);
  const amount = toNumber(budget.amount);
  const percentUsed = amount > 0 ? (used / amount) * 100 : 0;
  await createBudgetWarning(userId, budget.category, percentUsed);
  return { ...budget, amount, used, remaining: amount - used, percentUsed };
}

budgetsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const budgets = await prisma.budget.findMany({ where: { userId: auth.id }, orderBy: [{ year: "desc" }, { month: "desc" }] });
    res.json({ budgets: await Promise.all(budgets.map((budget) => formatBudget(auth.id, budget))) });
  })
);

budgetsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const data = budgetSchema.parse(req.body);
    const budget = await prisma.budget.upsert({
      where: { userId_category_month_year: { userId: auth.id, category: data.category, month: data.month, year: data.year } },
      update: data,
      create: { ...data, userId: auth.id }
    });
    res.status(201).json({ budget: await formatBudget(auth.id, budget) });
  })
);

budgetsRouter.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const id = requireId(req.params.id);
    const data = budgetSchema.partial().parse(req.body);
    const existing = await prisma.budget.findFirst({ where: { id, userId: auth.id } });
    if (!existing) throw new HttpError(404, "Budget not found");
    const budget = await prisma.budget.update({ where: { id }, data });
    res.json({ budget: await formatBudget(auth.id, budget) });
  })
);

budgetsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const id = requireId(req.params.id);
    const existing = await prisma.budget.findFirst({ where: { id, userId: auth.id } });
    if (!existing) throw new HttpError(404, "Budget not found");
    await prisma.budget.delete({ where: { id } });
    res.status(204).send();
  })
);
