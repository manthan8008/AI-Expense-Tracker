import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { aiRouter } from "./modules/ai/ai.routes.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { budgetsRouter } from "./modules/budgets/budgets.routes.js";
import { dashboardRouter } from "./modules/dashboard/dashboard.routes.js";
import { expensesRouter } from "./modules/expenses/expenses.routes.js";
import { goalsRouter } from "./modules/goals/goals.routes.js";
import { notificationsRouter } from "./modules/notifications/notifications.routes.js";
import { profileRouter } from "./modules/profile/profile.routes.js";
import { receiptsRouter } from "./modules/receipts/receipts.routes.js";
import { reportsRouter } from "./modules/reports/reports.routes.js";
import { errorHandler } from "./utils/http.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => res.json({ message: "FinPilot API is running" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRouter);
app.use("/api/expenses", expensesRouter);
app.use("/api/budgets", budgetsRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/ai", aiRouter);
app.use("/api/receipts", receiptsRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/goals", goalsRouter);
app.use("/api/profile", profileRouter);

app.use(errorHandler);
