import type { Express } from "express";

export type ParsedReceipt = {
  title: string;
  amount: number;
  category: "FOOD" | "TRANSPORT" | "RENT" | "SHOPPING" | "ENTERTAINMENT" | "HEALTHCARE" | "BILLS" | "OTHER";
  date: Date;
  notes?: string;
};

export interface OcrProvider {
  extract(file: Express.Multer.File): Promise<{ text: string; parsed: ParsedReceipt }>;
}

export class LocalOcrProvider implements OcrProvider {
  async extract(file: Express.Multer.File) {
    const raw = file.buffer.toString("utf8");
    const text = raw.trim() || `Receipt uploaded: ${file.originalname}`;
    const amountMatch = text.match(/(?:total|amount|paid)\D+(\d+(?:\.\d{1,2})?)/i);
    const parsed: ParsedReceipt = {
      title: file.originalname.replace(/\.[^.]+$/, "") || "Receipt expense",
      amount: amountMatch ? Number(amountMatch[1]) : 0,
      category: "OTHER",
      date: new Date(),
      notes: text.slice(0, 500)
    };
    return { text, parsed };
  }
}
