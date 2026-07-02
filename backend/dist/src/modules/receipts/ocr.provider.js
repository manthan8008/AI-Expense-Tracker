export class LocalOcrProvider {
    async extract(file) {
        const raw = file.buffer.toString("utf8");
        const text = raw.trim() || `Receipt uploaded: ${file.originalname}`;
        const amountMatch = text.match(/(?:total|amount|paid)\D+(\d+(?:\.\d{1,2})?)/i);
        const parsed = {
            title: file.originalname.replace(/\.[^.]+$/, "") || "Receipt expense",
            amount: amountMatch ? Number(amountMatch[1]) : 0,
            category: "OTHER",
            date: new Date(),
            notes: text.slice(0, 500)
        };
        return { text, parsed };
    }
}
