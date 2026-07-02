import { prisma } from "../../config/prisma.js";

export async function createNotificationForExpense(userId: string, amount: number, title: string) {
  if (amount >= 10000) {
    await prisma.notification.create({
      data: {
        userId,
        type: "LARGE_EXPENSE",
        title: "Large expense added",
        message: `${title} was recorded for ${amount.toLocaleString("en-IN")}.`
      }
    });
  }
}

export async function createBudgetWarning(userId: string, category: string, percent: number) {
  if (percent >= 100) {
    await prisma.notification.create({
      data: {
        userId,
        type: "BUDGET_EXCEEDED",
        title: "Budget exceeded",
        message: `${category} is at ${Math.round(percent)}% of its monthly budget.`
      }
    });
  }
}
