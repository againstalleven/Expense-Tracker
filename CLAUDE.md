# ExpenseTracker — Project Guide

## What this is
A personal expense tracker SaaS built with Vite + React + TypeScript + Supabase. Single user in practice (the owner), but architected for multi-user with full Row Level Security.

## Stack
- **Frontend:** React 19, TypeScript, Vite, react-router-dom v7, Recharts, date-fns
- **Backend:** Supabase (Postgres + Auth + RLS + Realtime)
- **Deployment:** Vercel (auto-deploys on push to `master` via GitHub)
- **Repo:** https://github.com/againstalleven/Expense-Tracker

## Local dev
```bash
npm install
npm run dev       # → http://localhost:5173
```
`.env.local` must exist with:
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```
**Note:** localhost talks directly to the production Supabase project — there is no separate dev database.

## Deploying
Push to `master` → Vercel auto-deploys. No manual step needed.

## Database
All schema and migrations live in `supabase/`. Run them in Supabase Dashboard → SQL Editor in this order if setting up from scratch:

| File | Purpose |
|------|---------|
| `schema.sql` | Core `expenses` table + RLS |
| `migration_dynamic_categories.sql` | Creates `categories` table + RLS + auto-seed trigger for new signups |
| `migration_recurring.sql` | Creates `recurring_expenses` table + `insert_monthly_recurring_expenses` RPC |

### Known gotcha — categories seeding
The `migration_dynamic_categories.sql` has a seed INSERT block that is **commented out**. It must be run manually for existing users (the trigger only fires for new signups). If a user's `categories` table is empty, the app falls back to `DEFAULT_CATEGORIES` in `src/types/index.ts`. The moment one real row exists in the DB, the fallback is replaced — so an unseeded table + first add = all defaults disappear. Fix: run the seed INSERT from the migration file with the user's UUID.

## Architecture

```
src/
  types/index.ts          — shared interfaces + DEFAULT_CATEGORIES fallback list
  services/
    supabase.ts           — Supabase client (reads VITE_* env vars)
    expenseService.ts     — CRUD for expenses
    categoriesService.ts  — CRUD for categories
    recurringService.ts   — CRUD + runAutoInsert RPC for recurring expenses
  hooks/
    useAuth.ts            — auth state + signUp/signIn/signOut
    useExpenses.ts        — expenses state with real-time Postgres subscription
    useCategories.ts      — categories list; falls back to DEFAULT_CATEGORIES if DB empty
  components/
    Navbar.tsx, Button.tsx, Input.tsx, Card.tsx
    CategoryBadge.tsx     — colored category pill (styled by keyword; unknown names get a hashed fallback colour)
    ExpenseRow.tsx        — single expense row with inline edit/delete
    ExpenseModal.tsx      — add/edit modal; fetches categories fresh on mount
  pages/
    LoginPage / SignupPage
    HomePage.tsx          — expense list with filters + pagination
    AddExpensePage.tsx    — dedicated add page
    DashboardPage.tsx     — monthly stats, pie chart, bar chart
    CategoriesPage.tsx    — manage saved categories
    RecurringPage.tsx     — recurring expenses with add/edit/pause/delete + manual run
  App.tsx                 — router + protected routes
```

## Key patterns
- **RLS everywhere:** every table has `user_id = auth.uid()` policies. Never bypass.
- **Service → Hook → Page:** all DB calls go through `*Service`, consumed via `use*` hooks, rendered in pages.
- **Expenses store category as plain text** — no FK to the categories table. Deleting a category never breaks existing expenses.
- **Recurring auto-insert** runs via a Supabase RPC (`insert_monthly_recurring_expenses`) called on app load and from the "Run now" button.
