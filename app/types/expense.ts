import type { CategoryId } from "../constants/categories";

export type Expense = {
  id: string;
  amount: number;
  category: CategoryId;
  description: string;
  date: string;
  createdAt: string;
};
