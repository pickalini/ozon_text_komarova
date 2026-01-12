import type { CategoryId } from "../constants/categories";

export type Expense = {
  id: string;
  amount: number;
  category: CategoryId;
  description: string;
  date: string; // YYYY-MM-DD (из input type="date")
  createdAt: string; // ISO (new Date().toISOString())
};
