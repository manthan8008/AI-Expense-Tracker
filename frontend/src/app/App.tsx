import { Route, Routes } from "react-router-dom";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { Layout } from "../components/Layout";
import { AiPage } from "../features/ai/AiPage";
import { LoginPage } from "../features/auth/LoginPage";
import { RegisterPage } from "../features/auth/RegisterPage";
import { BudgetsPage } from "../features/budgets/BudgetsPage";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { ExpensesPage } from "../features/expenses/ExpensesPage";
import { GoalsPage } from "../features/goals/GoalsPage";
import { ProfilePage } from "../features/profile/ProfilePage";
import { ReceiptsPage } from "../features/reports/ReceiptsPage";
import { ReportsPage } from "../features/reports/ReportsPage";
import { ProtectedRoute } from "../routes/ProtectedRoute";

export function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="/expenses" element={<ExpensesPage />} />
            <Route path="/budgets" element={<BudgetsPage />} />
            <Route path="/ai" element={<AiPage />} />
            <Route path="/receipts" element={<ReceiptsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}
