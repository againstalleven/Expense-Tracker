import { supabase } from './supabase';
import type { Expense, ExpenseInsert, ExpenseUpdate, FilterOptions } from '../types';

export const ExpenseService = {
  async getExpenses(filters?: FilterOptions): Promise<Expense[]> {
    let query = supabase
      .from('expenses')
      .select('*')
      .order('date', { ascending: false })
      .order('created_at', { ascending: false });

    if (filters?.category) {
      query = query.eq('category', filters.category);
    }

    // month + year take priority over freeform dateFrom/dateTo
    if (filters?.month || filters?.year) {
      const now = new Date();
      const y = filters.year ?? now.getFullYear();
      if (filters.month) {
        // specific month (and year)
        const start = new Date(y, filters.month - 1, 1).toISOString();
        const end   = new Date(y, filters.month, 0, 23, 59, 59, 999).toISOString();
        query = query.gte('date', start).lte('date', end);
      } else {
        // whole year
        const start = new Date(y, 0, 1).toISOString();
        const end   = new Date(y, 11, 31, 23, 59, 59, 999).toISOString();
        query = query.gte('date', start).lte('date', end);
      }
    } else {
      if (filters?.dateFrom) {
        query = query.gte('date', filters.dateFrom);
      }
      if (filters?.dateTo) {
        query = query.lte('date', filters.dateTo + 'T23:59:59');
      }
    }

    const { data, error } = await query;
    if (error) throw error;
    return data as Expense[];
  },

  async addExpense(expense: ExpenseInsert): Promise<Expense> {
    const { data, error } = await supabase
      .from('expenses')
      .insert([expense])
      .select()
      .single();

    if (error) throw error;
    return data as Expense;
  },

  async updateExpense(id: string, updates: ExpenseUpdate): Promise<Expense> {
    const { data, error } = await supabase
      .from('expenses')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Expense;
  },

  async deleteExpense(id: string): Promise<void> {
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async getMonthlyExpenses(year: number, month: number): Promise<Expense[]> {
    const start = new Date(year, month - 1, 1).toISOString();
    const end = new Date(year, month, 0, 23, 59, 59).toISOString();

    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .gte('date', start)
      .lte('date', end)
      .order('date', { ascending: false });

    if (error) throw error;
    return data as Expense[];
  },
};
