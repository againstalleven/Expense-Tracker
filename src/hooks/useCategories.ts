import { useEffect, useState } from 'react';
import { CategoriesService } from '../services/categoriesService';
import { DEFAULT_CATEGORIES } from '../types';

export function useCategories() {
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await CategoriesService.getAll();
      if (data.length > 0) setCategories(data);
    } catch {
      // fall back to defaults on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const addCategory = async (name: string) => {
    await CategoriesService.add(name);
    setCategories(prev =>
      [...prev, name].sort((a, b) => a.localeCompare(b))
    );
  };

  const deleteCategory = async (name: string) => {
    await CategoriesService.delete(name);
    setCategories(prev => prev.filter(c => c !== name));
  };

  return { categories, loading, addCategory, deleteCategory, reload: load };
}
