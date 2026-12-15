export type Category = string;

// Fallback list, shown only until the user's own categories load from the
// database (or if that request fails). Keep in sync with the signup seed in
// supabase/migration_dynamic_categories.sql.
export const DEFAULT_CATEGORIES: string[] = [
  'Housing', 'Groceries', 'Utilities', 'Transport', 'Health',
  'Education', 'Dining out', 'Entertainment', 'Misc',
];

export interface Expense {
  id: string;
  user_id: string;
  amount: number;
  category: string;
  note: string | null;
  date: string;
  created_at: string;
  updated_at: string;
}

export interface ExpenseInsert {
  amount: number;
  category: string;
  note?: string;
  date: string;
}

export interface ExpenseUpdate {
  amount?: number;
  category?: string;
  note?: string | null;
  date?: string;
}

export interface FilterOptions {
  category?: string;
  month?: number;
  year?: number;
  dateFrom?: string;
  dateTo?: string;
}

export interface CategoryTotal {
  category: string;
  total: number;
}

export interface MonthlyData {
  month: string;
  total: number;
}
