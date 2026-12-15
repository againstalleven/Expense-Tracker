import { useCallback, useEffect, useRef, useState } from 'react';
import { ExpenseService } from '../services/expenseService';
import { supabase } from '../services/supabase';
import type { Expense, ExpenseInsert, ExpenseUpdate, FilterOptions } from '../types';

export function useExpenses(filters?: FilterOptions) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const filtersRef = useRef(filters);
  filtersRef.current = filters;

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ExpenseService.getExpenses(filtersRef.current);
      setExpenses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load expenses');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses, filters?.category, filters?.month, filters?.year, filters?.dateFrom, filters?.dateTo]);

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('expenses-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'expenses' }, () => {
        fetchExpenses();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchExpenses]);

  const addExpense = async (expense: ExpenseInsert) => {
    const newExpense = await ExpenseService.addExpense(expense);
    setExpenses(prev => [newExpense, ...prev]);
    return newExpense;
  };

  const updateExpense = async (id: string, updates: ExpenseUpdate) => {
    const updated = await ExpenseService.updateExpense(id, updates);
    setExpenses(prev => prev.map(e => e.id === id ? updated : e));
    return updated;
  };

  const deleteExpense = async (id: string) => {
    await ExpenseService.deleteExpense(id);
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  return { expenses, loading, error, refetch: fetchExpenses, addExpense, updateExpense, deleteExpense };
}
