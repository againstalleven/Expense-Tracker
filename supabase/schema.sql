-- ============================================================
--  ExpenseTracker – Supabase Schema
--  Run this in: Supabase Dashboard → SQL Editor → New query
-- ============================================================

-- 1. Create the expenses table
CREATE TABLE IF NOT EXISTS public.expenses (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID        NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  amount      NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  category    TEXT        NOT NULL,  -- free text; each user's list lives in public.categories
  note        TEXT,
  date        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Index for fast per-user queries ordered by date
CREATE INDEX IF NOT EXISTS idx_expenses_user_date ON public.expenses (user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_user_category ON public.expenses (user_id, category);

-- 3. Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER expenses_updated_at
  BEFORE UPDATE ON public.expenses
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
--  Row Level Security (RLS)
-- ============================================================

-- 4. Enable RLS
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

-- 5. Users can only SELECT their own expenses
CREATE POLICY "users_select_own" ON public.expenses
  FOR SELECT USING (auth.uid() = user_id);

-- 6. Users can only INSERT their own expenses
CREATE POLICY "users_insert_own" ON public.expenses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 7. Users can only UPDATE their own expenses
CREATE POLICY "users_update_own" ON public.expenses
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 8. Users can only DELETE their own expenses
CREATE POLICY "users_delete_own" ON public.expenses
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================
--  Enable Realtime (optional but used by the app)
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.expenses;
