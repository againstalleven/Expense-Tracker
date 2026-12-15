import { supabase } from './supabase';
import type { Category } from '../types';

export interface RecurringExpense {
  id: string;
  user_id: string;
  amount: number;
  category: Category;
  note: string | null;
  day_of_month: number;
  is_active: boolean;
  last_inserted_month: string | null;
  created_at: string;
}

export interface RecurringInsert {
  amount: number;
  category: Category;
  note?: string;
  day_of_month?: number;
}

export const RecurringService = {
  async getAll(): Promise<RecurringExpense[]> {
    const { data, error } = await supabase
      .from('recurring_expenses')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data as RecurringExpense[];
  },

  async add(item: RecurringInsert): Promise<RecurringExpense> {
    const { data, error } = await supabase
      .from('recurring_expenses')
      .insert([item])
      .select()
      .single();
    if (error) throw error;
    return data as RecurringExpense;
  },

  async toggleActive(id: string, is_active: boolean): Promise<void> {
    const { error } = await supabase
      .from('recurring_expenses')
      .update({ is_active })
      .eq('id', id);
    if (error) throw error;
  },

  async update(id: string, updates: Partial<RecurringInsert>): Promise<RecurringExpense> {
    const { data, error } = await supabase
      .from('recurring_expenses')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as RecurringExpense;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('recurring_expenses')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  async runAutoInsert(): Promise<{ inserted: number; month: string }> {
    const { data, error } = await supabase.rpc('insert_monthly_recurring_expenses');
    if (error) throw error;
    return data as { inserted: number; month: string };
  },
};
