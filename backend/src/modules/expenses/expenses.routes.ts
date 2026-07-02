import { ExpenseCategory } from "@prisma/client";
import { Router } from "express";
import { prisma } from "../../config/prisma.js";
import { authMiddleware, currentUser } from "../../middleware/auth.js";
import { currentMonth, monthWindow } from "../../utils/dates.js";
import { asyncHandler, HttpError, requireId } from "../../utils/http.js";
import { toNumber } from "../../utils/money.js";
import { expenseSchema } from "../../utils/validation.js";
import { createNotificationForExpense } from "../notifications/notification.service.js";

export const expensesRouter = Router();
expensesRouter.use(authMiddleware);

expensesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const category = req.query.category as ExpenseCategory | undefined;
    const expenses = await prisma.expense.findMany({
      where: { userId: auth.id, ...(category ? { category } : {}) },
      orderBy: { date: "desc" },
      take: 100
    });
    res.json({ expenses: expenses.map((expense) => ({ ...expense, amount: toNumber(expense.amount) })) });
  })
);

expensesRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const data = expenseSchema.parse(req.body);
    const expense = await prisma.expense.create({ data: { ...data, userId: auth.id } });
    await createNotificationForExpense(auth.id, toNumber(expense.amount), expense.title);
    res.status(201).json({ expense: { ...expense, amount: toNumber(expense.amount) } });
  })
);

expensesRouter.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const id = requireId(req.params.id);
    const data = expenseSchema.partial().parse(req.body);
    const existing = await prisma.expense.findFirst({ where: { id, userId: auth.id } });
    if (!existing) throw new HttpError(404, "Expense not found");
    const expense = await prisma.expense.update({ where: { id }, data });
    res.json({ expense: { ...expense, amount: toNumber(expense.amount) } });
  })
);

expensesRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const id = requireId(req.params.id);
    const existing = await prisma.expense.findFirst({ where: { id, userId: auth.id } });
    if (!existing) throw new HttpError(404, "Expense not found");
    await prisma.expense.delete({ where: { id } });
    res.status(204).send();
  })
);

expensesRouter.get(
  "/summary/current-month",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const { month, year } = currentMonth();
    const { start, end } = monthWindow(month, year);
    const expenses = await prisma.expense.findMany({ where: { userId: auth.id, date: { gte: start, lt: end } } });
    const total = expenses.reduce((sum, expense) => sum + toNumber(expense.amount), 0);
    res.json({ total, count: expenses.length });
  })
);
