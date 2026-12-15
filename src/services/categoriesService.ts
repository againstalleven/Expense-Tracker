import { supabase } from './supabase';

export interface UserCategory {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

export const CategoriesService = {
  async getAll(): Promise<string[]> {
    const { data, error } = await supabase
      .from('categories')
      .select('name')
      .order('name', { ascending: true });
    if (error) throw error;
    return (data as { name: string }[]).map(r => r.name);
  },

  async add(name: string): Promise<void> {
    const { error } = await supabase
      .from('categories')
      .insert([{ name: name.trim() }]);
    if (error) throw error;
  },

  async delete(name: string): Promise<void> {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('name', name);
    if (error) throw error;
  },
};
