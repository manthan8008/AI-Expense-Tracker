import bcrypt from "bcrypt";
import { Router } from "express";
import { z } from "zod";
import { env } from "../../config/env.js";
import { prisma } from "../../config/prisma.js";
import { authMiddleware, currentUser, signToken } from "../../middleware/auth.js";
import { asyncHandler, HttpError } from "../../utils/http.js";
export const authRouter = Router();
const registerSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
    currency: z.string().min(3).max(3).default("INR")
});
const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1)
});
function sanitizeUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        currency: user.currency,
        monthlyIncome: user.monthlyIncome ? Number(user.monthlyIncome) : null,
        isDemo: user.isDemo
    };
}
authRouter.post("/register", asyncHandler(async (req, res) => {
    const data = registerSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing)
        throw new HttpError(409, "Email is already registered");
    const user = await prisma.user.create({
        data: {
            name: data.name,
            email: data.email.toLowerCase(),
            currency: data.currency.toUpperCase(),
            passwordHash: await bcrypt.hash(data.password, 12)
        }
    });
    res.status(201).json({ user: sanitizeUser(user), token: signToken({ id: user.id, email: user.email }) });
}));
authRouter.post("/login", asyncHandler(async (req, res) => {
    const data = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
    if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
        throw new HttpError(401, "Invalid email or password");
    }
    res.json({ user: sanitizeUser(user), token: signToken({ id: user.id, email: user.email }) });
}));
authRouter.post("/demo", asyncHandler(async (_req, res) => {
    const passwordHash = await bcrypt.hash(env.DEMO_PASSWORD, 12);
    const user = await prisma.user.upsert({
        where: { email: env.DEMO_EMAIL },
        update: {},
        create: {
            name: "Demo User",
            email: env.DEMO_EMAIL,
            passwordHash,
            currency: "INR",
            monthlyIncome: 125000,
            isDemo: true,
            expenses: {
                create: [
                    { title: "Rent", amount: 32000, category: "RENT", date: new Date(), notes: "Monthly apartment rent" },
                    { title: "Groceries", amount: 6400, category: "FOOD", date: new Date(), notes: "Weekly essentials" },
                    { title: "Metro card", amount: 1800, category: "TRANSPORT", date: new Date() },
                    { title: "Streaming", amount: 899, category: "ENTERTAINMENT", date: new Date() }
                ]
            },
            budgets: {
                create: [
                    { category: "FOOD", amount: 10000, month: new Date().getMonth() + 1, year: new Date().getFullYear() },
                    { category: "TRANSPORT", amount: 5000, month: new Date().getMonth() + 1, year: new Date().getFullYear() },
                    { category: "ENTERTAINMENT", amount: 3000, month: new Date().getMonth() + 1, year: new Date().getFullYear() }
                ]
            },
            goals: {
                create: [{ name: "Emergency Fund", targetAmount: 300000, currentAmount: 85000, targetDate: new Date(Date.now() + 180 * 86400000) }]
            }
        }
    });
    res.json({ user: sanitizeUser(user), token: signToken({ id: user.id, email: user.email }) });
}));
authRouter.get("/me", authMiddleware, asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: auth.id } });
    res.json({ user: sanitizeUser(user) });
}));
authRouter.post("/reset-password", asyncHandler(async (req, res) => {
    const data = z.object({ email: z.string().email() }).parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
    if (user) {
        const rawToken = crypto.randomUUID();
        await prisma.passwordResetToken.create({
            data: {
                userId: user.id,
                tokenHash: await bcrypt.hash(rawToken, 12),
                expiresAt: new Date(Date.now() + 30 * 60 * 1000)
            }
        });
    }
    res.json({ message: "If the email exists, password reset instructions were generated" });
}));
authRouter.post("/confirm-reset-password", asyncHandler(async (req, res) => {
    const data = z.object({ email: z.string().email(), token: z.string().min(8), password: z.string().min(8) }).parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
    if (!user)
        throw new HttpError(400, "Invalid reset token");
    const tokens = await prisma.passwordResetToken.findMany({
        where: { userId: user.id, usedAt: null, expiresAt: { gt: new Date() } },
        orderBy: { createdAt: "desc" },
        take: 5
    });
    const match = await Promise.any(tokens.map(async (token) => {
        if (await bcrypt.compare(data.token, token.tokenHash))
            return token;
        throw new Error("No match");
    })).catch(() => null);
    if (!match)
        throw new HttpError(400, "Invalid reset token");
    await prisma.$transaction([
        prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(data.password, 12) } }),
        prisma.passwordResetToken.update({ where: { id: match.id }, data: { usedAt: new Date() } })
    ]);
    res.json({ message: "Password updated" });
}));
