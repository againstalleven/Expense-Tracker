-- ============================================================
--  Recurring Expenses – Run in Supabase Dashboard → SQL Editor
-- ============================================================

-- 1. Table to store recurring expense templates
CREATE TABLE IF NOT EXISTS public.recurring_expenses (
  id              UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         UUID        NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  amount          NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  category        TEXT        NOT NULL,
  note            TEXT,
  day_of_month    INT         NOT NULL DEFAULT 1 CHECK (day_of_month BETWEEN 1 AND 28),
  is_active       BOOLEAN     NOT NULL DEFAULT true,
  last_inserted_month TEXT,   -- 'YYYY-MM' of last auto-insert, prevents duplicates
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. RLS
ALTER TABLE public.recurring_expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "recurring_select_own" ON public.recurring_expenses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "recurring_insert_own" ON public.recurring_expenses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "recurring_update_own" ON public.recurring_expenses FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "recurring_delete_own" ON public.recurring_expenses FOR DELETE USING (auth.uid() = user_id);

-- 3. Auto-insert function (SECURITY DEFINER runs as owner, bypasses RLS so it can write on behalf of users)
CREATE OR REPLACE FUNCTION public.insert_monthly_recurring_expenses()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  current_month TEXT := TO_CHAR(NOW() AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM');
  rec           RECORD;
  inserted_count INT := 0;
BEGIN
  FOR rec IN
    SELECT * FROM public.recurring_expenses
    WHERE is_active = true
      AND (last_inserted_month IS NULL OR last_inserted_month != current_month)
      AND EXTRACT(DAY FROM (NOW() AT TIME ZONE 'Asia/Kolkata')) >= day_of_month
  LOOP
    INSERT INTO public.expenses (user_id, amount, category, note, date)
    VALUES (
      rec.user_id,
      rec.amount,
      rec.category,
      COALESCE(NULLIF(rec.note, ''), '[recurring]'),
      (DATE_TRUNC('month', NOW() AT TIME ZONE 'Asia/Kolkata') + (rec.day_of_month - 1) * INTERVAL '1 day')
    );

    UPDATE public.recurring_expenses
    SET last_inserted_month = current_month
    WHERE id = rec.id;

    inserted_count := inserted_count + 1;
  END LOOP;

  RETURN jsonb_build_object('inserted', inserted_count, 'month', current_month);
END;
$$;

-- Grant execute to authenticated users (the function runs as owner internally)
GRANT EXECUTE ON FUNCTION public.insert_monthly_recurring_expenses() TO authenticated;


-- ============================================================
--  (Optional) pg_cron – auto-run on 1st of every month at 6 AM IST (12:30 AM UTC)
--  Enable pg_cron first: Supabase Dashboard → Database → Extensions → pg_cron
-- ============================================================
-- SELECT cron.schedule('monthly-recurring', '30 0 1 * *', 'SELECT public.insert_monthly_recurring_expenses()');


-- ============================================================
--  (Optional) Example recurring expenses
--  Replace 'YOUR-USER-UUID' with the UUID from:
--  Supabase Dashboard → Authentication → Users
--  You can also add these from the Recurring page in the app.
-- ============================================================
/*
INSERT INTO public.recurring_expenses (user_id, amount, category, note, day_of_month) VALUES
  ('YOUR-USER-UUID', 15000, 'Housing',       'Rent',        1),
  ('YOUR-USER-UUID', 499,   'Utilities',     'Phone plan',  5),
  ('YOUR-USER-UUID', 199,   'Entertainment', 'Streaming',  10);
*/
