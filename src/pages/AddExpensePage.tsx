import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useExpenses } from '../hooks/useExpenses';
import { useCategories } from '../hooks/useCategories';
import { Button } from '../components/Button';
import { Input, TextArea } from '../components/Input';
import { Card } from '../components/Card';
import { CategoryBadge } from '../components/CategoryBadge';
import { format } from 'date-fns';

const CUSTOM_VALUE = '__custom__';

interface FormState {
  amount: string;
  categorySelect: string;
  customCategory: string;
  note: string;
  date: string;
}

interface FormErrors {
  amount?: string;
  category?: string;
  date?: string;
}

export function AddExpensePage() {
  const navigate = useNavigate();
  const { addExpense } = useExpenses();
  const { categories } = useCategories();

  const [form, setForm] = useState<FormState>({
    amount: '',
    categorySelect: 'Grocery',
    customCategory: '',
    note: '',
    date: format(new Date(), 'yyyy-MM-dd'),
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const resolvedCategory =
    form.categorySelect === CUSTOM_VALUE ? form.customCategory.trim() : form.categorySelect;

  const validate = (): boolean => {
    const errs: FormErrors = {};
    const amt = parseFloat(form.amount);
    if (!form.amount || isNaN(amt) || amt <= 0) errs.amount = 'Enter a valid amount greater than 0';
    if (!resolvedCategory) errs.category = 'Enter a category name';
    if (!form.date) errs.date = 'Date is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const doSave = async () => {
    await addExpense({
      amount: parseFloat(form.amount),
      category: resolvedCategory,
      note: form.note.trim() || undefined,
      date: new Date(form.date).toISOString(),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await doSave();
      setSaved(true);
      setTimeout(() => navigate('/'), 1000);
    } catch { setSaving(false); }
  };

  const handleAddAnother = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await doSave();
      setForm(f => ({ ...f, amount: '', customCategory: '', note: '', date: format(new Date(), 'yyyy-MM-dd') }));
      setErrors({});
    } finally { setSaving(false); }
  };

  if (saved) {
    return (
      <div style={pageStyle}>
        <Card style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 48 }}>✅</div>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: '16px 0 8px' }}>Expense added!</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>Redirecting to your expenses…</p>
        </Card>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div>
        <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 4 }}>Add Expense</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>Record a new expense</p>
      </div>

      <Card>
        <form style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <Input
            label="Amount (₹)"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={form.amount}
            onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
            error={errors.amount}
          />

          {/* Category pill picker */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <label style={{ fontSize: 13, fontWeight: 500 }}>Category</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, categorySelect: cat, customCategory: '' }))}
                  style={{
                    border: form.categorySelect === cat ? '2px solid var(--color-primary)' : '2px solid transparent',
                    borderRadius: 20,
                    background: 'none',
                    padding: '2px 2px',
                    cursor: 'pointer',
                    transform: form.categorySelect === cat ? 'scale(1.08)' : 'scale(1)',
                    transition: 'all 0.15s',
                  }}
                >
                  <CategoryBadge category={cat} />
                </button>
              ))}

              {/* Custom option */}
              <button
                type="button"
                onClick={() => setForm(f => ({ ...f, categorySelect: CUSTOM_VALUE }))}
                style={{
                  border: form.categorySelect === CUSTOM_VALUE ? '2px solid var(--color-primary)' : '2px dashed var(--color-border)',
                  borderRadius: 20,
                  background: 'none',
                  padding: '4px 12px',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 600,
                  color: form.categorySelect === CUSTOM_VALUE ? 'var(--color-primary)' : 'var(--color-text-muted)',
                  transition: 'all 0.15s',
                }}
              >
                ✏️ Custom…
              </button>
            </div>

            {form.categorySelect === CUSTOM_VALUE && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <input
                  autoFocus
                  placeholder="Type a category (e.g. Movies)"
                  value={form.customCategory}
                  onChange={e => setForm(f => ({ ...f, customCategory: e.target.value }))}
                  style={{
                    padding: '10px 14px',
                    border: `1.5px solid ${errors.category ? 'var(--color-danger)' : 'var(--color-primary)'}`,
                    borderRadius: 'var(--radius-md)',
                    fontSize: 14,
                    color: 'var(--color-text)',
                    background: 'var(--color-surface)',
                    outline: 'none',
                    width: '100%',
                  }}
                />
                <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                  Used only for this expense. To add permanently, go to Categories.
                </span>
              </div>
            )}
            {errors.category && (
              <span style={{ fontSize: 12, color: 'var(--color-danger)' }}>{errors.category}</span>
            )}
          </div>

          <Input
            label="Date"
            type="date"
            value={form.date}
            onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
            error={errors.date}
            max={format(new Date(), 'yyyy-MM-dd')}
          />

          <TextArea
            label="Note (optional)"
            placeholder="What was this for?"
            value={form.note}
            onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
          />

          <div style={{ display: 'flex', gap: 12, paddingTop: 4, flexWrap: 'wrap' }}>
            <Button type="button" variant="ghost" onClick={() => navigate('/')}>Cancel</Button>
            <Button type="button" variant="secondary" loading={saving} onClick={handleAddAnother}>
              Save & add another
            </Button>
            <Button type="submit" loading={saving} onClick={handleSubmit}>
              Save expense
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

const pageStyle: React.CSSProperties = {
  maxWidth: 600,
  margin: '0 auto',
  padding: '32px 16px',
  display: 'flex',
  flexDirection: 'column',
  gap: 24,
};
