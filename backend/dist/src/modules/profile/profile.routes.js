import bcrypt from "bcrypt";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/prisma.js";
import { authMiddleware, currentUser } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/http.js";
import { toNumber } from "../../utils/money.js";
export const profileRouter = Router();
profileRouter.use(authMiddleware);
profileRouter.put("/", asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const data = z
        .object({
        name: z.string().min(2).optional(),
        currency: z.string().min(3).max(3).optional(),
        monthlyIncome: z.coerce.number().positive().optional().nullable(),
        password: z.string().min(8).optional()
    })
        .parse(req.body);
    const user = await prisma.user.update({
        where: { id: auth.id },
        data: {
            name: data.name,
            currency: data.currency?.toUpperCase(),
            monthlyIncome: data.monthlyIncome,
            passwordHash: data.password ? await bcrypt.hash(data.password, 12) : undefined
        }
    });
    res.json({
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            currency: user.currency,
            monthlyIncome: toNumber(user.monthlyIncome),
            isDemo: user.isDemo
        }
    });
}));
