# FinPilot Architecture

## System Architecture

FinPilot is a production-oriented SaaS personal finance tracker split into two deployable apps:

- `frontend`: React, TypeScript, Tailwind CSS, React Router, Recharts, Framer Motion.
- `backend`: Node.js, Express, TypeScript, Prisma ORM, PostgreSQL, JWT auth, bcrypt password hashing.

The frontend communicates with the backend through a JSON REST API. Authentication uses JWT bearer tokens stored client-side. The backend owns validation, authorization, analytics aggregation, OpenAI calls, OCR abstraction, PDF/CSV exports, and Prisma persistence.

## Database Schema

Core tables:

- `User`: profile, currency, income, password hash, demo marker.
- `Expense`: title, amount, category, date, notes, currency, optional receipt.
- `Budget`: monthly category budgets with user/category/month/year uniqueness.
- `AiMessage`: durable AI chat history.
- `Receipt`: uploaded receipt metadata, OCR text, parsed JSON.
- `Notification`: budget, large expense, bill, and system notifications.
- `FinancialGoal`: goal tracking with target/current amounts and status.
- `PasswordResetToken`: hashed reset tokens with expiry and usage state.

Enums:

- `ExpenseCategory`: `FOOD`, `TRANSPORT`, `RENT`, `SHOPPING`, `ENTERTAINMENT`, `HEALTHCARE`, `BILLS`, `OTHER`.
- `NotificationType`: `BUDGET_EXCEEDED`, `LARGE_EXPENSE`, `UPCOMING_BILL`, `SYSTEM`.
- `GoalStatus`: `ACTIVE`, `COMPLETED`, `PAUSED`.

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/demo`
- `GET /api/auth/me`
- `POST /api/auth/reset-password`
- `POST /api/auth/confirm-reset-password`
- `GET /api/dashboard`
- `GET /api/expenses`
- `POST /api/expenses`
- `PUT /api/expenses/:id`
- `DELETE /api/expenses/:id`
- `GET /api/budgets`
- `POST /api/budgets`
- `PUT /api/budgets/:id`
- `DELETE /api/budgets/:id`
- `GET /api/ai/history`
- `POST /api/ai/chat`
- `POST /api/ai/insights`
- `POST /api/receipts/scan`
- `GET /api/reports/spending?format=json|csv|pdf`
- `GET /api/notifications`
- `PATCH /api/notifications/:id/read`
- `GET /api/goals`
- `POST /api/goals`
- `PUT /api/goals/:id`
- `DELETE /api/goals/:id`
- `PUT /api/profile`

## Folder Structure

```text
fullstack-app/
  ARCHITECTURE.md
  README.md
  backend/
    prisma/
      schema.prisma
      seed.ts
    src/
      config/
      middleware/
      modules/
      utils/
      app.ts
      server.ts
  frontend/
    src/
      app/
      components/
      features/
      lib/
      routes/
      main.tsx
      styles.css
```

## AI Integration

The backend uses the official OpenAI SDK and the Responses API. `OPENAI_MODEL` defaults to `gpt-5.5` and can be changed without code changes. If `OPENAI_API_KEY` is absent, the AI route returns local deterministic insights so the app remains usable in demos.

## Receipt OCR

OCR is hidden behind `OcrProvider`. The included `LocalOcrProvider` is a lightweight development fallback. Replace it with a cloud OCR adapter without changing the route contract.
