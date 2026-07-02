import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/prisma.js";
import { authMiddleware, currentUser } from "../../middleware/auth.js";
import { asyncHandler, HttpError, requireId } from "../../utils/http.js";
import { toNumber } from "../../utils/money.js";

export const goalsRouter = Router();
goalsRouter.use(authMiddleware);

const goalSchema = z.object({
  name: z.string().min(2),
  targetAmount: z.coerce.number().positive(),
  currentAmount: z.coerce.number().min(0).default(0),
  targetDate: z.coerce.date().optional().nullable(),
  status: z.enum(["ACTIVE", "COMPLETED", "PAUSED"]).default("ACTIVE")
});

const formatGoal = (goal: Awaited<ReturnType<typeof prisma.financialGoal.findMany>>[number]) => ({
  ...goal,
  targetAmount: toNumber(goal.targetAmount),
  currentAmount: toNumber(goal.currentAmount),
  percentComplete: toNumber(goal.targetAmount) > 0 ? (toNumber(goal.currentAmount) / toNumber(goal.targetAmount)) * 100 : 0
});

goalsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const goals = await prisma.financialGoal.findMany({ where: { userId: auth.id }, orderBy: { createdAt: "desc" } });
    res.json({ goals: goals.map(formatGoal) });
  })
);

goalsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const data = goalSchema.parse(req.body);
    const goal = await prisma.financialGoal.create({ data: { ...data, userId: auth.id } });
    res.status(201).json({ goal: formatGoal(goal) });
  })
);

goalsRouter.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const id = requireId(req.params.id);
    const data = goalSchema.partial().parse(req.body);
    const existing = await prisma.financialGoal.findFirst({ where: { id, userId: auth.id } });
    if (!existing) throw new HttpError(404, "Goal not found");
    const goal = await prisma.financialGoal.update({ where: { id }, data });
    res.json({ goal: formatGoal(goal) });
  })
);

goalsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const id = requireId(req.params.id);
    const existing = await prisma.financialGoal.findFirst({ where: { id, userId: auth.id } });
    if (!existing) throw new HttpError(404, "Goal not found");
    await prisma.financialGoal.delete({ where: { id } });
    res.status(204).send();
  })
);
