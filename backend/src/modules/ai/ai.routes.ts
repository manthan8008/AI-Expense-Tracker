import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/prisma.js";
import { authMiddleware, currentUser } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/http.js";
import { answerFinanceQuestion, generateInsights } from "./ai.service.js";

export const aiRouter = Router();
aiRouter.use(authMiddleware);

aiRouter.get(
  "/history",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const messages = await prisma.aiMessage.findMany({ where: { userId: auth.id }, orderBy: { createdAt: "asc" }, take: 100 });
    res.json({ messages });
  })
);

aiRouter.post(
  "/chat",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const { message } = z.object({ message: z.string().min(2) }).parse(req.body);
    const answer = await answerFinanceQuestion(auth.id, message);
    res.json({ answer });
  })
);

aiRouter.post(
  "/insights",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const insight = await generateInsights(auth.id);
    res.json({ insight });
  })
);
