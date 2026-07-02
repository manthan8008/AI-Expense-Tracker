import OpenAI from "openai";
import { env } from "../../config/env.js";
import { prisma } from "../../config/prisma.js";
import { roundMoney, toNumber } from "../../utils/money.js";
const client = env.OPENAI_API_KEY ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;
export async function getFinanceContext(userId) {
    const expenses = await prisma.expense.findMany({ where: { userId }, orderBy: { date: "desc" }, take: 250 });
    const budgets = await prisma.budget.findMany({ where: { userId }, orderBy: [{ year: "desc" }, { month: "desc" }], take: 60 });
    const totals = expenses.reduce((acc, expense) => {
        acc[expense.category] = roundMoney((acc[expense.category] ?? 0) + toNumber(expense.amount));
        return acc;
    }, {});
    return {
        expenses: expenses.map((expense) => ({
            title: expense.title,
            amount: toNumber(expense.amount),
            category: expense.category,
            date: expense.date.toISOString().slice(0, 10),
            notes: expense.notes
        })),
        budgets: budgets.map((budget) => ({
            category: budget.category,
            amount: toNumber(budget.amount),
            month: budget.month,
            year: budget.year
        })),
        totals
    };
}
export async function answerFinanceQuestion(userId, question) {
    const context = await getFinanceContext(userId);
    await prisma.aiMessage.create({ data: { userId, role: "user", content: question } });
    if (!client) {
        const highest = Object.entries(context.totals).sort((a, b) => b[1] - a[1])[0];
        const fallback = highest
            ? `OpenAI is not configured yet. Based on your local data, ${highest[0]} is currently your highest category at ${highest[1].toLocaleString("en-IN")}.`
            : "OpenAI is not configured yet. Add expenses and set OPENAI_API_KEY to unlock personalized insights.";
        await prisma.aiMessage.create({ data: { userId, role: "assistant", content: fallback } });
        return fallback;
    }
    const response = await client.responses.create({
        model: env.OPENAI_MODEL,
        input: [
            {
                role: "system",
                content: "You are a careful personal finance assistant. Give concise, actionable insights. Do not provide regulated financial advice; focus on budgeting, spending patterns, and savings habits."
            },
            {
                role: "user",
                content: `Question: ${question}\n\nFinance JSON:\n${JSON.stringify(context)}`
            }
        ]
    });
    const content = response.output_text || "I could not generate an insight right now.";
    await prisma.aiMessage.create({ data: { userId, role: "assistant", content } });
    return content;
}
export async function generateInsights(userId) {
    return answerFinanceQuestion(userId, "Analyze my spending habits, identify overspending, compare categories, recommend monthly budgets, and suggest practical savings actions.");
}
