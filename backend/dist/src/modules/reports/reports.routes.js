import PDFDocument from "pdfkit";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/prisma.js";
import { authMiddleware, currentUser } from "../../middleware/auth.js";
import { monthWindow } from "../../utils/dates.js";
import { asyncHandler } from "../../utils/http.js";
import { toNumber } from "../../utils/money.js";
export const reportsRouter = Router();
reportsRouter.use(authMiddleware);
const querySchema = z.object({
    month: z.coerce.number().int().min(1).max(12).optional(),
    year: z.coerce.number().int().optional(),
    format: z.enum(["json", "csv", "pdf"]).default("json")
});
reportsRouter.get("/spending", asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const query = querySchema.parse(req.query);
    const where = query.month && query.year ? { userId: auth.id, date: { gte: monthWindow(query.month, query.year).start, lt: monthWindow(query.month, query.year).end } } : { userId: auth.id };
    const expenses = await prisma.expense.findMany({ where, orderBy: { date: "desc" } });
    const rows = expenses.map((expense) => ({
        title: expense.title,
        amount: toNumber(expense.amount),
        category: expense.category,
        date: expense.date.toISOString().slice(0, 10),
        notes: expense.notes ?? ""
    }));
    if (query.format === "csv") {
        const csv = ["title,amount,category,date,notes", ...rows.map((row) => [row.title, row.amount, row.category, row.date, row.notes].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))].join("\n");
        res.setHeader("Content-Type", "text/csv");
        res.setHeader("Content-Disposition", "attachment; filename=spending-report.csv");
        return res.send(csv);
    }
    if (query.format === "pdf") {
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", "attachment; filename=spending-report.pdf");
        const doc = new PDFDocument({ margin: 48 });
        doc.pipe(res);
        doc.fontSize(20).text("Spending Report");
        doc.moveDown();
        rows.forEach((row) => doc.fontSize(10).text(`${row.date} | ${row.category} | ${row.title} | ${row.amount}`));
        doc.end();
        return;
    }
    res.json({ rows, total: rows.reduce((sum, row) => sum + row.amount, 0) });
}));
