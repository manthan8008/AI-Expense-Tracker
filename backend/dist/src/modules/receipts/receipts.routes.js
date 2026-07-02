import multer from "multer";
import { Router } from "express";
import { prisma } from "../../config/prisma.js";
import { authMiddleware, currentUser } from "../../middleware/auth.js";
import { asyncHandler, HttpError } from "../../utils/http.js";
import { toNumber } from "../../utils/money.js";
import { LocalOcrProvider } from "./ocr.provider.js";
export const receiptsRouter = Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 8 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (["image/png", "image/jpeg", "application/pdf"].includes(file.mimetype))
            cb(null, true);
        else
            cb(new HttpError(415, "Only PNG, JPG, and PDF receipts are supported"));
    }
});
const ocrProvider = new LocalOcrProvider();
receiptsRouter.use(authMiddleware);
receiptsRouter.post("/scan", upload.single("receipt"), asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    if (!req.file)
        throw new HttpError(400, "Receipt file is required");
    const { text, parsed } = await ocrProvider.extract(req.file);
    const receipt = await prisma.receipt.create({
        data: {
            userId: auth.id,
            fileName: req.file.originalname,
            mimeType: req.file.mimetype,
            extractedText: text,
            parsedJson: parsed
        }
    });
    const expense = parsed.amount > 0
        ? await prisma.expense.create({
            data: {
                userId: auth.id,
                receiptId: receipt.id,
                title: parsed.title,
                amount: parsed.amount,
                category: parsed.category,
                date: parsed.date,
                notes: parsed.notes
            }
        })
        : null;
    res.status(201).json({ receipt, expense: expense ? { ...expense, amount: toNumber(expense.amount) } : null });
}));
