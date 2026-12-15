import React, { useState } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useCategories } from '../hooks/useCategories';
import { ExpenseRow } from '../components/ExpenseRow';
import { ExpenseModal } from '../components/ExpenseModal';
import { Button } from '../components/Button';
import { Select } from '../components/Input';
import { Card } from '../components/Card';
import type { Expense, FilterOptions } from '../types';
import { Input } from '../components/Input';

const PAGE_SIZE = 15;

const MONTHS = [
  { value: 1,  label: 'January' },
  { value: 2,  label: 'February' },
  { value: 3,  label: 'March' },
  { value: 4,  label: 'April' },
  { value: 5,  label: 'May' },
  { value: 6,  label: 'June' },
  { value: 7,  label: 'July' },
  { value: 8,  label: 'August' },
  { value: 9,  label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 2019 }, (_, i) => CURRENT_YEAR - i);

function hasActiveFilters(f: FilterOptions) {
  return !!(f.category || f.month || f.year || f.dateFrom || f.dateTo);
}

export function HomePage() {
  const _now = new Date();
  const [filters, setFilters] = useState<FilterOptions>({
    month: _now.getMonth() + 1,
    year: _now.getFullYear(),
  });
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | undefined>();

  const { expenses, loading, error, addExpense, updateExpense, deleteExpense } = useExpenses(filters);
  const { categories } = useCategories();

  const paginated = expenses.slice(0, page * PAGE_SIZE);
  const hasMore = expenses.length > page * PAGE_SIZE;

  const setFilter = <K extends keyof FilterOptions>(key: K, value: FilterOptions[K]) => {
    setPage(1);
    setFilters(f => ({ ...f, [key]: value }));
  };

  const clearFilters = () => { setPage(1); setFilters({}); };

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditingExpense(undefined);
  };

  const handleSave = async (data: import('../types').ExpenseInsert | import('../types').ExpenseUpdate) => {
    if (editingExpense) {
      await updateExpense(editingExpense.id, data);
    } else {
      await addExpense(data as import('../types').ExpenseInsert);
    }
  };

  const totalShown = expenses.reduce((sum, e) => sum + e.amount, 0);

  // Label shown when month/year filters are active
  const periodLabel = (() => {
    if (filters.month && filters.year) {
      return `${MONTHS[filters.month - 1].label} ${filters.year}`;
    }
    if (filters.month) return MONTHS[filters.month - 1].label;
    if (filters.year)  return String(filters.year);
    return null;
  })();

  return (
    <div style={pageStyle}>
      <div style={headerStyle}>
        <div>
          <h1 style={titleStyle}>Expenses</h1>
          {!loading && (
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 2 }}>
              {expenses.length} transaction{expenses.length !== 1 ? 's' : ''}
              {periodLabel ? ` · ${periodLabel}` : ''}
              {' · '}Total: <strong>₹{totalShown.toFixed(2)}</strong>
            </p>
          )}
        </div>
        <Button onClick={() => { setEditingExpense(undefined); setModalOpen(true); }}>
          + Add expense
        </Button>
      </div>

      {/* Filters */}
      <Card padding="16px 20px">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

          {/* Row 1: Category + Month + Year */}
          <div style={filterRowStyle}>
            {/* Category */}
            <Select
              value={filters.category || ''}
              onChange={e => setFilter('category', e.target.value)}
              options={[{ value: '', label: 'All categories' }, ...categories.map(c => ({ value: c, label: c }))]}
              style={{ flex: '1 1 10px' }}
            />

            {/* Month */}
            <Select
              value={filters.month ?? ''}
              onChange={e => {
                const v = e.target.value;
                setFilter('month', v === '' ? undefined : Number(v));
              }}
              options={[
                { value: '', label: 'All months' },
                ...MONTHS.map(m => ({ value: String(m.value), label: m.label })),
              ]}
              style={{ flex: '1 1 10px' }}
            />

            {/* Year */}
            <Select
              value={filters.year ?? ''}
              onChange={e => {
                const v = e.target.value;
                setFilter('year', v === '' ? undefined : Number(v));
              }}
              options={[
                { value: '', label: 'All years' },
                ...YEARS.map(y => ({ value: String(y), label: String(y) })),
              ]}
              style={{ flex: '0 1 10px' }}
            />
          </div>

          {/* Row 2: Date range (from / to) */}
          <div style={filterRowStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>Date range</span>
              <Input
                type="date"
                value={filters.dateFrom || ''}
                onChange={e => setFilter('dateFrom', e.target.value || undefined)}
                style={{ flex: '1 1 10px' }}
                disabled={!!(filters.month || filters.year)}
                title={filters.month || filters.year ? 'Clear month/year to use date range' : ''}
              />
              <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>→</span>
              <Input
                type="date"
                value={filters.dateTo || ''}
                onChange={e => setFilter('dateTo', e.target.value || undefined)}
                style={{ flex: '1 1 10px' }}
                disabled={!!(filters.month || filters.year)}
                title={filters.month || filters.year ? 'Clear month/year to use date range' : ''}
              />
            </div>

            {hasActiveFilters(filters) && (
              <Button variant="ghost" size="sm" onClick={clearFilters} style={{ whiteSpace: 'nowrap' }}>
                Clear all
              </Button>
            )}
          </div>

          {/* Active filter chips */}
          {hasActiveFilters(filters) && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {filters.category && <Chip label={filters.category} onRemove={() => setFilter('category', '')} />}
              {filters.month    && <Chip label={MONTHS[filters.month - 1].label} onRemove={() => setFilter('month', undefined)} />}
              {filters.year     && <Chip label={String(filters.year)} onRemove={() => setFilter('year', undefined)} />}
              {filters.dateFrom && <Chip label={`From ${filters.dateFrom}`} onRemove={() => setFilter('dateFrom', undefined)} />}
              {filters.dateTo   && <Chip label={`To ${filters.dateTo}`} onRemove={() => setFilter('dateTo', undefined)} />}
            </div>
          )}
        </div>
      </Card>

      {/* List */}
      <Card padding="0">
        {loading ? (
          <div style={emptyStyle}>
            <Spinner />
            <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>Loading expenses…</span>
          </div>
        ) : error ? (
          <div style={emptyStyle}>
            <span style={{ color: 'var(--color-danger)', fontSize: 14 }}>{error}</span>
          </div>
        ) : expenses.length === 0 ? (
          <div style={emptyStyle}>
            <span style={{ fontSize: 40 }}>📭</span>
            <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
              {hasActiveFilters(filters) ? 'No expenses match your filters.' : 'No expenses yet. Add your first one!'}
            </span>
            {!hasActiveFilters(filters) && (
              <Button onClick={() => setModalOpen(true)} size="sm">+ Add expense</Button>
            )}
          </div>
        ) : (
          <>
            {paginated.map(expense => (
              <ExpenseRow
                key={expense.id}
                expense={expense}
                onEdit={handleEdit}
                onDelete={deleteExpense}
              />
            ))}
            {hasMore && (
              <div style={{ padding: '16px 20px', textAlign: 'center' }}>
                <Button variant="secondary" onClick={() => setPage(p => p + 1)}>
                  Load more ({expenses.length - paginated.length} remaining)
                </Button>
              </div>
            )}
          </>
        )}
      </Card>

      {modalOpen && (
        <ExpenseModal
          onClose={handleModalClose}
          onSave={handleSave}
          expense={editingExpense}
        />
      )}
    </div>
  );
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500,
      background: 'var(--color-primary-light)', color: 'var(--color-primary-dark)',
      border: '1px solid var(--color-primary)',
    }}>
      {label}
      <button onClick={onRemove} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: 12, lineHeight: 1, color: 'inherit', display: 'flex', alignItems: 'center' }}>✕</button>
    </span>
  );
}

function Spinner() {
  return (
    <div style={{
      width: 28, height: 28, border: '3px solid var(--color-border)',
      borderTopColor: 'var(--color-primary)', borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
    }} />
  );
}

const pageStyle: React.CSSProperties = {
  maxWidth: 800,
  margin: '0 auto',
  padding: '32px 16px',
  display: 'flex',
  flexDirection: 'column',
  gap: 20,
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 12,
};

const titleStyle: React.CSSProperties = {
  fontSize: 26,
  fontWeight: 800,
  letterSpacing: '-0.5px',
};

const filterRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: 10,
  flexWrap: 'wrap',
  alignItems: 'center',
};

const emptyStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 12,
  padding: '48px 24px',
};
