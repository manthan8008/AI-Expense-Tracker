# FinPilot

AI-powered personal finance tracker with React, TypeScript, Express, Prisma, PostgreSQL, JWT auth, and OpenAI integration.

## Structure

```text
fullstack-app/
  backend/   # Express TypeScript API
  frontend/  # React TypeScript SaaS app
```

## Backend

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`, `JWT_SECRET`, and optionally `OPENAI_API_KEY`.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL`.

## Demo Account

Use the "Try demo account" button on the login screen. The backend creates a demo user with starter data on demand.

## Architecture

See `ARCHITECTURE.md` for the system design, database schema, API endpoints, and folder structure.
