# ExpenseTracker

A personal expense tracker I built, use every day: log spending, see where the money goes each month, and let fixed monthly bills add themselves.

## Features

- **Email sign-up and login** using Supabase Auth, with protected routes
- **Expense list** with filters by category, month and date range, "load more" paging, and inline edit/delete
- **Quick add page** with a tap-to-pick category grid
- **Dashboard** with the monthly total, daily average, top category, a category pie chart and a month-by-month bar chart (Recharts)
- **Your own categories:** add or remove them; each new account starts with a sensible default set
- **Recurring expenses** such as rent or subscriptions: set them once and they are added automatically each month, with edit, pause and a manual "Run now"
- **Real-time sync** across tabs and devices through Supabase Realtime
- **Light/dark theme** and a mobile-friendly layout

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 19, TypeScript, Vite, react-router-dom, Recharts, date-fns |
| Backend | Supabase: Postgres, Auth, Row-Level Security, Realtime, a PL/pgSQL RPC |
| Hosting | Vercel, deployed automatically from GitHub |

## How the data is secured

There is no custom API server. The browser talks to Supabase directly with the public anon key, so all access control lives in Postgres:

- **Row-level security is enabled on every table** (`expenses`, `categories`, `recurring_expenses`).
- **Every policy is per user:** `auth.uid() = user_id`. A signed-in user can only read or write their own rows, and other users' data is invisible to queries and to the Realtime feed.
- **`user_id` defaults to `auth.uid()`** in the database, so the client never supplies it and can't spoof it.
- **Foreign keys cascade from `auth.users`**, so deleting an account removes all of its data.
- **Secrets stay out of git:** the Supabase URL and anon key come from environment variables (`.env.local` locally, Vercel env vars in production).

The policies are in [`supabase/`](supabase/), and [SETUP.md](SETUP.md#5-row-level-security) has a table of them.

## Project structure

```
src/
  services/    one module per table; the only place that calls Supabase
  hooks/       useAuth, useExpenses (with Realtime), useCategories, useTheme
  pages/       Home, AddExpense, Dashboard, Recurring, Categories, Login, Signup
  components/  Navbar, ExpenseModal, ExpenseRow, CategoryBadge, form controls
  types/       shared TypeScript types
supabase/      SQL for tables, RLS policies, triggers and the recurring-expense RPC
```

Data flows **service → hook → page**, so UI code never touches the database client directly.

## Run it locally

You'll need Node.js 20.19+ and a free Supabase project.

```bash
git clone https://github.com/againstalleven/Expense-Tracker.git
cd Expense-Tracker
cp .env.example .env.local   # add your Supabase URL and anon key
npm install
npm run dev                  # http://localhost:5173
```

Before the first run, create the tables by running the three SQL files in `supabase/` in your project's SQL Editor. [SETUP.md](SETUP.md) walks through every step, including deploying to Vercel.

## Built with Claude Code

This project was built with [Claude Code](https://claude.com/claude-code), Anthropic's agentic coding tool.

## License

[MIT](LICENSE)
