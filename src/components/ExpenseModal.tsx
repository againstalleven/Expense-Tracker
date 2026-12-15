import React, { useEffect, useState } from 'react';
import { Button } from './Button';
import { Input, TextArea } from './Input';
import type { Expense, ExpenseInsert, ExpenseUpdate } from '../types';
import { useCategories } from '../hooks/useCategories';
import { format } from 'date-fns';

const CUSTOM_VALUE = '__custom__';

interface Props {
  onClose: () => void;
  onSave: (data: ExpenseInsert | ExpenseUpdate) => Promise<void>;
  expense?: Expense;
}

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

export function ExpenseModal({ onClose, onSave, expense }: Props) {
  const { categories } = useCategories();

  const initialCategory = expense?.category ?? 'Grocery';
  const isCustomInitial = expense?.category
    ? !categories.includes(expense.category)
    : false;

  const [form, setForm] = useState<FormState>({
    amount: expense ? String(expense.amount) : '',
    categorySelect: isCustomInitial ? CUSTOM_VALUE : initialCategory,
    customCategory: isCustomInitial ? (expense?.category ?? '') : '',
    note: expense?.note || '',
    date: expense ? format(new Date(expense.date), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await onSave({
        amount: parseFloat(form.amount),
        category: resolvedCategory,
        note: form.note.trim() || null,
        date: new Date(form.date).toISOString(),
      });
      onClose();
    } catch {
      setSaving(false);
    }
  };

  return (
    <div style={overlayStyle} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={modalStyle}>
        <div style={headerStyle}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>
            {expense ? 'Edit Expense' : 'Add Expense'}
          </h2>
          <button onClick={onClose} style={closeStyle} aria-label="Close">✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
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

          {/* Category selector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={labelStyle}>Category</label>
            <select
              value={form.categorySelect}
              onChange={e => setForm(f => ({ ...f, categorySelect: e.target.value, customCategory: '' }))}
              style={{
                ...selectStyle,
                borderColor: errors.category ? 'var(--color-danger)' : 'var(--color-border)',
              }}
            >
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
              <option disabled>──────────</option>
              <option value={CUSTOM_VALUE}>✏️ Enter custom category…</option>
            </select>

            {form.categorySelect === CUSTOM_VALUE && (
              <input
                autoFocus
                placeholder="Type a category name (e.g. Movies)"
                value={form.customCategory}
                onChange={e => setForm(f => ({ ...f, customCategory: e.target.value }))}
                style={{
                  ...selectStyle,
                  borderColor: errors.category ? 'var(--color-danger)' : 'var(--color-primary)',
                  outline: 'none',
                }}
              />
            )}
            {errors.category && (
              <span style={{ fontSize: 12, color: 'var(--color-danger)' }}>{errors.category}</span>
            )}
            {form.categorySelect === CUSTOM_VALUE && (
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                This custom category will only be used for this expense.
              </span>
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

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', paddingTop: 4 }}>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={saving}>
              {expense ? 'Save changes' : 'Add expense'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  width: '100%',
  height: '100%',
  background: 'rgba(15,23,42,0.45)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 200,
  padding: '16px',
  overflowY: 'auto',
  WebkitOverflowScrolling: 'touch',
};

const modalStyle: React.CSSProperties = {
  background: 'var(--color-surface)',
  borderRadius: 'var(--radius-lg)',
  boxShadow: 'var(--shadow-lg)',
  width: '100%',
  maxWidth: 460,
  padding: 24,
  margin: 'auto',
  maxHeight: '90vh',
  overflowY: 'auto',
  position: 'relative',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 24,
};

const closeStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  fontSize: 18,
  color: 'var(--color-text-muted)',
  cursor: 'pointer',
  padding: 4,
  lineHeight: 1,
};

const labelStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 500,
  color: 'var(--color-text)',
};

const selectStyle: React.CSSProperties = {
  padding: '10px 14px',
  border: '1.5px solid var(--color-border)',
  borderRadius: 'var(--radius-md)',
  fontSize: 14,
  color: 'var(--color-text)',
  background: 'var(--color-surface)',
  width: '100%',
};
