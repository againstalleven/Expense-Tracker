# ExpenseTracker – Setup Guide

How to run your own copy of the app against your own Supabase project.

## Prerequisites
- Node.js 20.19+ or 22.12+ (required by Vite 8)
- A free [Supabase](https://supabase.com) account

---

## 1. Supabase project

### 1a. Create a project
1. Go to https://supabase.com → **New project**
2. Choose a name, database password and region
3. Wait a couple of minutes for it to provision

### 1b. Run the SQL files
Open your project → **SQL Editor** → **New query**, then paste and run each file below, in this order:

| # | File | What it creates |
|---|------|-----------------|
| 1 | `supabase/schema.sql` | `expenses` table, indexes, `updated_at` trigger, RLS policies, Realtime |
| 2 | `supabase/migration_dynamic_categories.sql` | `categories` table + RLS, and a trigger that seeds a starter category list for every new signup |
| 3 | `supabase/migration_recurring.sql` | `recurring_expenses` table + RLS, and the `insert_monthly_recurring_expenses()` function |

Each file should finish with "Success. No rows returned".

Both migration files end with optional seed blocks that are commented out. You only need them for users who signed up **before** you ran the migration; replace `YOUR-USER-UUID` with the user's ID from **Authentication → Users**.

`migration_recurring.sql` also contains an optional, commented-out `pg_cron` schedule. Without it, recurring expenses are still added whenever the app loads, or when you press **Run now** on the Recurring page.

### 1c. Get your API keys
1. Go to **Project Settings → API**
2. Copy:
   - **Project URL** (looks like `https://xxxx.supabase.co`)
   - **anon / public** key

The anon key is safe to expose in a browser app; row-level security is what keeps each user's data private.

### 1d. Auth settings (optional)
- Supabase requires email confirmation by default. For local testing you can turn it off under **Authentication → Sign In / Providers → Email**.
- If you deploy a personal instance publicly, consider turning off **Allow new users to sign up** once your own account exists.

---

## 2. Local development

```bash
git clone <your-fork-url>
cd Expense-Tracker

# Create your env file and fill in the two values from step 1c
cp .env.example .env.local
#   VITE_SUPABASE_URL=https://xxxx.supabase.co
#   VITE_SUPABASE_ANON_KEY=<your anon key>

npm install
npm run dev
# → http://localhost:5173
```

Other scripts:

```bash
npm run build     # type-check + production build into dist/
npm run lint      # ESLint
npm run preview   # serve the production build locally
```

---

## 3. Deploy to Vercel

1. Import the GitHub repo in Vercel (framework preset: **Vite**).
2. In **Project Settings → Environment Variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Deploy. Every push to the production branch redeploys automatically.

In Supabase, add your Vercel URL under **Authentication → URL Configuration** so sign-up confirmation links point at it.

---

## 4. Architecture

```
src/
  types/index.ts        Shared interfaces + DEFAULT_CATEGORIES fallback list
  services/             All Supabase calls (one service per table)
    supabase.ts           Client singleton (reads VITE_* env vars)
    expenseService.ts     Expense CRUD + queries
    categoriesService.ts  Category CRUD
    recurringService.ts   Recurring CRUD + runAutoInsert() RPC
  hooks/                State for pages, built on the services
    useAuth.ts            Auth state, signUp/signIn/signOut
    useExpenses.ts        Expenses with a Realtime subscription
    useCategories.ts      User's categories (falls back to defaults until loaded)
    useTheme.ts           Light/dark theme
  contexts/ThemeContext.tsx
  components/           Navbar, Button, Input/Select, Card,
                        CategoryBadge, ExpenseRow, ExpenseModal
  pages/                Login, Signup, Home (list + filters),
                        AddExpense, Dashboard (charts),
                        Recurring, Categories
  App.tsx               Router + protected routes; runs recurring auto-insert on load
supabase/               SQL for tables, policies, triggers and functions
```

Data flows **service → hook → page**: pages never call Supabase directly.

Expenses store their category as plain text, so deleting a category never breaks existing expenses.

---

## 5. Row-level security

RLS is enabled on every table, and every policy restricts rows to the signed-in user (`auth.uid() = user_id`):

| Table | SELECT | INSERT | UPDATE | DELETE |
|-------|:------:|:------:|:------:|:------:|
| `expenses` | ✓ | ✓ | ✓ | ✓ |
| `categories` | ✓ | ✓ | – | ✓ |
| `recurring_expenses` | ✓ | ✓ | ✓ | ✓ |

`user_id` defaults to `auth.uid()`, so the client never sends it. Even if a frontend bug sent the wrong `user_id`, Postgres would reject the write.

`insert_monthly_recurring_expenses()` is `SECURITY DEFINER` so it can also run from `pg_cron` with no user session. Each run processes every due template and writes each expense to that template's owner, at most once per month per template. It returns only a count of inserted rows, never row data.

---

## 6. Real-time

The app subscribes to `postgres_changes` on `expenses`, so an insert, update or delete from any tab or device refreshes the list. RLS applies to the subscription too.
