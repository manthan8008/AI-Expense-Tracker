export type Category = "FOOD" | "TRANSPORT" | "RENT" | "SHOPPING" | "ENTERTAINMENT" | "HEALTHCARE" | "BILLS" | "OTHER";

export type User = {
  id: string;
  name: string;
  email: string;
  currency: string;
  monthlyIncome: number | null;
  isDemo: boolean;
};

export type Expense = {
  id: string;
  title: string;
  amount: number;
  category: Category;
  date: string;
  notes?: string | null;
  currency: string;
};

export type Budget = {
  id: string;
  category: Category;
  amount: number;
  used: number;
  remaining: number;
  percentUsed: number;
  month: number;
  year: number;
};

export type Goal = {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate?: string | null;
  status: "ACTIVE" | "COMPLETED" | "PAUSED";
  percentComplete: number;
};
