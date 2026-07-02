import { ExpenseCategory } from "@prisma/client";
import { z } from "zod";
export const categorySchema = z.nativeEnum(ExpenseCategory);
export const expenseSchema = z.object({
    title: z.string().min(2),
    amount: z.coerce.number().positive(),
    category: categorySchema,
    date: z.coerce.date(),
    notes: z.string().optional().nullable(),
    currency: z.string().min(3).max(3).default("INR")
});
export const budgetSchema = z.object({
    category: categorySchema,
    amount: z.coerce.number().positive(),
    month: z.coerce.number().int().min(1).max(12),
    year: z.coerce.number().int().min(2020).max(2100),
    currency: z.string().min(3).max(3).default("INR")
});
