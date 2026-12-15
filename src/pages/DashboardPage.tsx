import { useMemo, useState } from 'react';
import { format, getMonth, getYear, subMonths } from 'date-fns';
import { ExpenseService } from '../services/expenseService';
import { useEffect } from 'react';
import type { CategoryTotal, Expense } from '../types';
import { Card } from '../components/Card';
import { CategoryBadge } from '../components/CategoryBadge';
import { Button } from '../components/Button';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const PIE_COLORS = ['#6366f1', '#f59e0b', '#22c55e', '#ef4444', '#8b5cf6', '#64748b'];

export function DashboardPage() {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState({ year: getYear(now), month: getMonth(now) + 1 });
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    ExpenseService.getMonthlyExpenses(selectedMonth.year, selectedMonth.month)
      .then(setExpenses)
      .finally(() => setLoading(false));
  }, [selectedMonth.year, selectedMonth.month]);

  const monthLabel = format(new Date(selectedMonth.year, selectedMonth.month - 1), 'MMMM yyyy');

  const monthlyTotal = useMemo(() => expenses.reduce((s, e) => s + e.amount, 0), [expenses]);

  const categoryTotals: CategoryTotal[] = useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of expenses) {
      map[e.category] = (map[e.category] || 0) + e.amount;
    }
    return Object.entries(map)
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total);
  }, [expenses]);

  const last6Months = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const d = subMonths(now, 5 - i);
      return {
        month: format(d, 'MMM'),
        year: getYear(d),
        monthNum: getMonth(d) + 1,
        total: 0,
      };
    });
  }, []);

  const [monthlyTrend, setMonthlyTrend] = useState(last6Months);

  useEffect(() => {
    const promises = last6Months.map(m =>
      ExpenseService.getMonthlyExpenses(m.year, m.monthNum)
        .then(exps => ({ ...m, total: exps.reduce((s, e) => s + e.amount, 0) }))
    );
    Promise.all(promises).then(setMonthlyTrend);
  }, []);

  const goToPrevMonth = () => {
    const d = subMonths(new Date(selectedMonth.year, selectedMonth.month - 1), 1);
    setSelectedMonth({ year: getYear(d), month: getMonth(d) + 1 });
  };

  const goToNextMonth = () => {
    const d = new Date(selectedMonth.year, selectedMonth.month, 1);
    if (d > now) return;
    setSelectedMonth({ year: getYear(d), month: getMonth(d) + 1 });
  };

  const isCurrentMonth = selectedMonth.year === getYear(now) && selectedMonth.month === getMonth(now) + 1;

  return (
    <div style={pageStyle}>
      <style>{dashboardCss}</style>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 4 }}>Dashboard</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>Your spending overview</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button variant="ghost" size="sm" onClick={goToPrevMonth}>‹</Button>
          <span style={{ fontSize: 15, fontWeight: 600, minWidth: 130, textAlign: 'center' }}>{monthLabel}</span>
          <Button variant="ghost" size="sm" onClick={goToNextMonth} disabled={isCurrentMonth}>›</Button>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <Spinner />
        </div>
      ) : (
        <>
          {/* Summary stat cards */}
          <div style={gridStyle}>
            <StatCard
              label="Monthly Total"
              value={`₹${monthlyTotal.toFixed(2)}`}
              icon="💰"
              color="var(--color-primary)"
              bg="var(--color-primary-light)"
            />
            <StatCard
              label="Transactions"
              value={String(expenses.length)}
              icon="📋"
              color="#0369a1"
              bg="#e0f2fe"
            />
            <StatCard
              label="Avg per day"
              value={`₹${expenses.length > 0 ? (monthlyTotal / daysInMonth(selectedMonth.year, selectedMonth.month)).toFixed(2) : '0.00'}`}
              icon="📅"
              color="#7c3aed"
              bg="#ede9fe"
            />
            <StatCard
              label="Top category"
              value={categoryTotals[0]?.category || '—'}
              icon="🏆"
              color="#b45309"
              bg="#fef3c7"
            />
          </div>

          <div className="dashboard-charts-grid">
            {/* Category breakdown */}
            <Card style={{ gridColumn: expenses.length === 0 ? 'span 2' : undefined }}>
              <h3 style={sectionTitle}>Category Breakdown</h3>
              {categoryTotals.length === 0 ? (
                <EmptyChart />
              ) : (
                <>
                  <div style={{ height: 220 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryTotals}
                          dataKey="total"
                          nameKey="category"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          label={({ name, percent }: { name?: string; percent?: number }) =>
                            `${name ?? ''} ${((percent ?? 0) * 100).toFixed(0)}%`
                          }
                          labelLine={false}
                          fontSize={11}
                        >
                          {categoryTotals.map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`₹${Number(value).toFixed(2)}`, 'Total']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
                    {categoryTotals.map((ct, i) => (
                      <div key={ct.category} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ width: 10, height: 10, borderRadius: '50%', background: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                          <CategoryBadge category={ct.category} size="sm" />
                        </div>
                        <span style={{ fontWeight: 600, fontSize: 14 }}>₹{ct.total.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </Card>

            {/* 6-month trend */}
            <Card>
              <h3 style={sectionTitle}>6-Month Trend</h3>
              <div style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyTrend} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--color-text-muted)' }} />
                    <YAxis tick={{ fontSize: 12, fill: 'var(--color-text-muted)' }} tickFormatter={v => `₹${v}`} />
                    <Tooltip formatter={(value) => [`₹${Number(value).toFixed(2)}`, 'Total']} />
                    <Bar dataKey="total" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value, icon, color, bg }: { label: string; value: string; icon: string; color: string; bg: string }) {
  return (
    <Card padding="20px">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
          {icon}
        </div>
        <div>
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
          <div style={{ fontSize: 22, fontWeight: 800, color, marginTop: 2, letterSpacing: '-0.5px' }}>{value}</div>
        </div>
      </div>
    </Card>
  );
}

function EmptyChart() {
  return (
    <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--color-text-muted)', fontSize: 14 }}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>📊</div>
      No data for this month
    </div>
  );
}

function Spinner() {
  return (
    <div style={{
      width: 32, height: 32, border: '3px solid var(--color-border)',
      borderTopColor: 'var(--color-primary)', borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
      display: 'inline-block',
    }} />
  );
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

const dashboardCss = `
  .dashboard-charts-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 20px;
  }
  @media (min-width: 768px) {
    .dashboard-charts-grid {
      grid-template-columns: 1fr 1fr;
    }
  }
`;

const pageStyle: React.CSSProperties = {
  maxWidth: 1000,
  margin: '0 auto',
  padding: '32px 16px',
  display: 'flex',
  flexDirection: 'column',
  gap: 24,
};

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: 16,
};

const sectionTitle: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 700,
  marginBottom: 16,
  color: 'var(--color-text)',
};
