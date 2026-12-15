import React, { useEffect, useState } from 'react';
import { RecurringService } from '../services/recurringService';
import type { RecurringExpense, RecurringInsert } from '../services/recurringService';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input, Select } from '../components/Input';
import { CategoryBadge } from '../components/CategoryBadge';
import { useCategories } from '../hooks/useCategories';
import { format, addMonths, startOfMonth } from 'date-fns';

const ORDINAL = (n: number) => {
  const s = ['th','st','nd','rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

export function RecurringPage() {
  const [items, setItems] = useState<RecurringExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setItems(await RecurringService.getAll());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleRunNow = async () => {
    setRunning(true);
    setRunResult(null);
    try {
      const result = await RecurringService.runAutoInsert();
      setRunResult(
        result.inserted > 0
          ? `✅ Inserted ${result.inserted} expense${result.inserted > 1 ? 's' : ''} for ${result.month}`
          : `ℹ️ All recurring expenses already inserted for ${result.month}`
      );
      load();
    } catch (e) {
      setRunResult(`❌ ${e instanceof Error ? e.message : 'Failed'}`);
    } finally {
      setRunning(false);
    }
  };

  const handleToggle = async (item: RecurringExpense) => {
    await RecurringService.toggleActive(item.id, !item.is_active);
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, is_active: !i.is_active } : i));
  };

  const handleDelete = async (id: string) => {
    await RecurringService.delete(id);
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const handleAdd = async (data: RecurringInsert) => {
    const added = await RecurringService.add(data);
    setItems(prev => [...prev, added]);
    setShowAdd(false);
  };

  const handleEdit = async (id: string, data: RecurringInsert) => {
    const updated = await RecurringService.update(id, data);
    setItems(prev => prev.map(i => i.id === id ? updated : i));
  };

  const activeItems  = items.filter(i => i.is_active);
  const monthlyTotal = activeItems.reduce((s, i) => s + i.amount, 0);
  const nextMonth    = format(startOfMonth(addMonths(new Date(), 1)), 'MMMM yyyy');

  return (
    <div style={pageStyle}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 4 }}>Recurring Expenses</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
            Auto-inserted on the due date each month when you open the app
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="secondary" onClick={handleRunNow} loading={running}>
            ▶ Run now
          </Button>
          <Button onClick={() => setShowAdd(true)}>+ Add recurring</Button>
        </div>
      </div>

      {/* Run result banner */}
      {runResult && (
        <div style={{
          padding: '12px 16px', borderRadius: 'var(--radius-md)', fontSize: 14,
          background: runResult.startsWith('✅') ? 'var(--color-success-light)' : runResult.startsWith('❌') ? 'var(--color-danger-light)' : 'var(--color-primary-light)',
          color: runResult.startsWith('✅') ? 'var(--color-success)' : runResult.startsWith('❌') ? 'var(--color-danger)' : 'var(--color-primary-dark)',
          border: '1px solid currentColor',
        }}>
          {runResult}
        </div>
      )}

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
        <Card padding="18px 20px">
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Monthly Committed</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--color-primary)', marginTop: 4 }}>₹{monthlyTotal.toLocaleString('en-IN')}</div>
        </Card>
        <Card padding="18px 20px">
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Active entries</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--color-text)', marginTop: 4 }}>{activeItems.length}</div>
        </Card>
        <Card padding="18px 20px">
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Next auto-insert</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text)', marginTop: 4 }}>{nextMonth}</div>
        </Card>
      </div>

      {/* Add form */}
      {showAdd && (
        <Card>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18 }}>New recurring expense</h3>
          <RecurringForm onSave={handleAdd} onCancel={() => setShowAdd(false)} />
        </Card>
      )}

      {/* List */}
      <Card padding="0">
        {loading ? (
          <div style={centerStyle}><Spinner /></div>
        ) : items.length === 0 ? (
          <div style={{ ...centerStyle, flexDirection: 'column', gap: 12, padding: 48 }}>
            <span style={{ fontSize: 36 }}>🔁</span>
            <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>No recurring expenses yet.</span>
            <Button size="sm" onClick={() => setShowAdd(true)}>+ Add one</Button>
          </div>
        ) : (
          <>
            {/* Table header */}
            <div style={{ ...rowStyle, background: 'var(--color-surface-2)', borderBottom: '2px solid var(--color-border)', fontWeight: 600, fontSize: 12, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              <span style={{ flex: 2 }}>Category</span>
              <span style={{ flex: 1, textAlign: 'right' }}>Amount</span>
              <span style={{ flex: 1, textAlign: 'center' }}>Due</span>
              <span style={{ flex: 1, textAlign: 'center' }}>Last run</span>
              <span style={{ flex: 1, textAlign: 'center' }}>Status</span>
              <span style={{ width: 110 }}></span>
            </div>

            {items.map(item => (
              <RecurringRow
                key={item.id}
                item={item}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ))}

            {/* Footer total */}
            <div style={{ padding: '14px 20px', borderTop: '2px solid var(--color-border)', display: 'flex', justifyContent: 'flex-end', gap: 8, fontSize: 14 }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Active monthly total:</span>
              <strong>₹{monthlyTotal.toLocaleString('en-IN')}</strong>
            </div>
          </>
        )}
      </Card>

      <p style={{ fontSize: 12, color: 'var(--color-text-light)', textAlign: 'center' }}>
        Expenses are auto-inserted when you open the app on or after the due date. Toggling off pauses a recurring entry without deleting it.
      </p>
    </div>
  );
}

function RecurringRow({ item, onToggle, onDelete, onEdit }: {
  item: RecurringExpense;
  onToggle: (item: RecurringExpense) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, data: RecurringInsert) => Promise<void>;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)' }}>
        <RecurringForm
          initialValues={{ amount: String(item.amount), category: item.category, note: item.note ?? '', day_of_month: String(item.day_of_month) }}
          onSave={async (data) => { await onEdit(item.id, data); setEditing(false); }}
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div style={{ ...rowStyle, opacity: item.is_active ? 1 : 0.5, borderBottom: '1px solid var(--color-border)' }}>
      <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <CategoryBadge category={item.category} size="sm" />
        {item.note && item.note !== '[recurring]' && (
          <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{item.note}</span>
        )}
      </div>
      <span style={{ flex: 1, textAlign: 'right', fontWeight: 700, fontSize: 15 }}>
        ₹{item.amount.toLocaleString('en-IN')}
      </span>
      <span style={{ flex: 1, textAlign: 'center', fontSize: 13, color: 'var(--color-text-muted)' }}>
        {ORDINAL(item.day_of_month)}
      </span>
      <span style={{ flex: 1, textAlign: 'center', fontSize: 12, color: 'var(--color-text-light)' }}>
        {item.last_inserted_month ?? '—'}
      </span>
      <span style={{ flex: 1, textAlign: 'center' }}>
        <span style={{
          display: 'inline-block', padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
          background: item.is_active ? 'var(--color-success-light)' : 'var(--color-surface-2)',
          color: item.is_active ? 'var(--color-success)' : 'var(--color-text-light)',
        }}>
          {item.is_active ? 'Active' : 'Paused'}
        </span>
      </span>
      <div style={{ width: 110, display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
        <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>✏️</Button>
        <Button variant="ghost" size="sm" onClick={() => onToggle(item)}>
          {item.is_active ? '⏸' : '▶'}
        </Button>
        <Button
          variant={confirmDelete ? 'danger' : 'ghost'}
          size="sm"
          onClick={() => {
            if (confirmDelete) onDelete(item.id);
            else setConfirmDelete(true);
          }}
          onBlur={() => setTimeout(() => setConfirmDelete(false), 200)}
        >
          {confirmDelete ? '✓' : '✕'}
        </Button>
      </div>
    </div>
  );
}

interface RecurringFormProps {
  initialValues?: { amount: string; category: string; note: string; day_of_month: string };
  onSave: (data: RecurringInsert) => Promise<void>;
  onCancel: () => void;
}

function RecurringForm({ initialValues, onSave, onCancel }: RecurringFormProps) {
  const { categories } = useCategories();
  const [form, setForm] = useState<{ amount: string; category: string; note: string; day_of_month: string }>({
    amount: initialValues?.amount ?? '',
    category: initialValues?.category ?? '',
    note: initialValues?.note ?? '',
    day_of_month: initialValues?.day_of_month ?? '1',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(form.amount);
    if (!form.amount || isNaN(amt) || amt <= 0) { setError('Enter a valid amount'); return; }
    setSaving(true);
    try {
      await onSave({
        amount: amt,
        // An empty value means the user kept the preselected first option.
        category: form.category || categories[0],
        note: form.note.trim() || undefined,
        day_of_month: parseInt(form.day_of_month),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
      <div style={{ flex: '1 1 120px' }}>
        <Input label="Amount (₹)" type="number" min="1" step="0.01" placeholder="0" value={form.amount}
          onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} error={error || undefined} />
      </div>
      <div style={{ flex: '2 1 160px' }}>
        <Select label="Category" value={form.category}
          onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
          options={categories.map(c => ({ value: c, label: c }))} />
      </div>
      <div style={{ flex: '1 1 100px' }}>
        <Select label="Day of month" value={form.day_of_month}
          onChange={e => setForm(f => ({ ...f, day_of_month: e.target.value }))}
          options={Array.from({ length: 28 }, (_, i) => ({ value: String(i + 1), label: ORDINAL(i + 1) }))} />
      </div>
      <div style={{ flex: '2 1 160px' }}>
        <Input label="Note (optional)" placeholder="e.g. SBI home loan" value={form.note}
          onChange={e => setForm(f => ({ ...f, note: e.target.value }))} />
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>Save</Button>
      </div>
    </form>
  );
}

function Spinner() {
  return <div style={{ width: 28, height: 28, border: '3px solid var(--color-border)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />;
}

const pageStyle: React.CSSProperties = {
  maxWidth: 960,
  margin: '0 auto',
  padding: '32px 16px',
  display: 'flex',
  flexDirection: 'column',
  gap: 20,
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  padding: '14px 20px',
};

const centerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 40,
};
