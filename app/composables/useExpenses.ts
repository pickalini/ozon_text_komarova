import type { Expense } from "../types/expense";
import type { CategoryId } from "../constants/categories";

type NewExpenseInput = {
  amount: number;
  category: CategoryId;
  description: string;
  date: string;
};

const STORAGE_KEY = "expenses";

function safeParseExpenses(raw: string | null): Expense[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter((x): x is Expense => {
      return (
        x &&
        typeof x === "object" &&
        typeof x.id === "string" &&
        typeof x.amount === "number" &&
        typeof x.category === "string" &&
        typeof x.description === "string" &&
        typeof x.date === "string" &&
        typeof x.createdAt === "string"
      );
    });
  } catch {
    return [];
  }
}
function sortExpenses(list: Expense[]) {
  return [...list].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date); //новые даты сверху
    return b.createdAt.localeCompare(a.createdAt); //если дата равна, тогда кто позже создан
  });
}

function uid() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(16).slice(2);
}

export function useExpenses() {
  //SSR: на сервере localStorage нет, поэтому стартуем с []
  const expenses = useState<Expense[]>("expenses", () => []);

  //загружаем из localStorage ТОЛЬКО в браузере, после монтирования
  onMounted(() => {
    const loaded = safeParseExpenses(localStorage.getItem(STORAGE_KEY));
    expenses.value = sortExpenses(loaded);
  });

  function persist(list: Expense[]) {
    //localStorage существует только на клиенте
    if (!import.meta.client) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function addExpense(input: NewExpenseInput) {
    const expense: Expense = {
      id: uid(),
      amount: input.amount,
      category: input.category,
      description: input.description,
      date: input.date,
      createdAt: new Date().toISOString(),
    };

    const next = sortExpenses([expense, ...expenses.value]);
    expenses.value = next;
    persist(next);
  }

  function removeExpense(id: string) {
    const next = sortExpenses(expenses.value.filter((e) => e.id !== id));
    expenses.value = next;
    persist(next);
  }

  return { expenses, addExpense, removeExpense };
}
