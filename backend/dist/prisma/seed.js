import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
    const email = process.env.DEMO_EMAIL ?? "demo@finpilot.app";
    const password = process.env.DEMO_PASSWORD ?? "DemoPass123!";
    await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
            name: "Demo User",
            email,
            passwordHash: await bcrypt.hash(password, 12),
            currency: "INR",
            monthlyIncome: 125000,
            isDemo: true
        }
    });
}
main().finally(async () => {
    await prisma.$disconnect();
});
