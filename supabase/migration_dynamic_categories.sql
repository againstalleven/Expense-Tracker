-- ============================================================
--  Dynamic Categories – Run in Supabase Dashboard → SQL Editor
-- ============================================================

-- 1. Drop the hardcoded CHECK constraint on expenses.category
ALTER TABLE public.expenses DROP CONSTRAINT IF EXISTS expenses_category_check;

-- 2. Create per-user categories table
CREATE TABLE IF NOT EXISTS public.categories (
  id         UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    UUID        NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name       TEXT        NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, name)
);

-- 3. RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "categories_select_own" ON public.categories FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "categories_insert_own" ON public.categories FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "categories_delete_own" ON public.categories FOR DELETE USING (auth.uid() = user_id);

-- 4. Seed the default categories for users who signed up before this migration
-- Replace 'YOUR-USER-UUID' with the UUID from Supabase → Authentication → Users
/*
INSERT INTO public.categories (user_id, name) VALUES
  ('YOUR-USER-UUID', 'Housing'),
  ('YOUR-USER-UUID', 'Groceries'),
  ('YOUR-USER-UUID', 'Utilities'),
  ('YOUR-USER-UUID', 'Transport'),
  ('YOUR-USER-UUID', 'Health'),
  ('YOUR-USER-UUID', 'Education'),
  ('YOUR-USER-UUID', 'Dining out'),
  ('YOUR-USER-UUID', 'Entertainment'),
  ('YOUR-USER-UUID', 'Misc')
ON CONFLICT (user_id, name) DO NOTHING;
*/

-- 5. Auto-seed categories for NEW signups via a trigger
CREATE OR REPLACE FUNCTION public.seed_default_categories()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.categories (user_id, name) VALUES
    (NEW.id, 'Housing'),
    (NEW.id, 'Groceries'),
    (NEW.id, 'Utilities'),
    (NEW.id, 'Transport'),
    (NEW.id, 'Health'),
    (NEW.id, 'Education'),
    (NEW.id, 'Dining out'),
    (NEW.id, 'Entertainment'),
    (NEW.id, 'Misc')
  ON CONFLICT (user_id, name) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created_seed_categories
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.seed_default_categories();
