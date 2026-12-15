import { useState } from 'react';
import { format } from 'date-fns';
import type { Expense } from '../types';
import { CategoryBadge } from './CategoryBadge';
import { Button } from './Button';

interface Props {
  expense: Expense;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => Promise<void>;
}

export function ExpenseRow({ expense, onEdit, onDelete }: Props) {
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    try {
      await onDelete(expense.id);
    } catch {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div style={rowStyle}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text)' }}>
            ₹{expense.amount.toFixed(2)}
          </span>
          <CategoryBadge category={expense.category} size="sm" />
          {expense.note && (
          <span style={{ fontSize: 13, color: 'var(--color-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {expense.note}
          </span>
        )}
        <span style={{ fontSize: 12, color: 'var(--color-text-light)' }}>
          {format(new Date(expense.date), 'MMM d, yyyy')}
        </span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
        <Button variant="ghost" size="sm" onClick={() => { setConfirmDelete(false); onEdit(expense); }}>
          Edit
        </Button>
        <Button
          variant={confirmDelete ? 'danger' : 'ghost'}
          size="sm"
          loading={deleting}
          onClick={handleDelete}
          onBlur={() => setTimeout(() => setConfirmDelete(false), 200)}
          style={{ minWidth: confirmDelete ? 80 : undefined }}
        >
          {confirmDelete ? 'Confirm' : 'Delete'}
        </Button>
      </div>
    </div>
  );
}

const rowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  padding: '1px 1px',
  borderBottom: '1px solid var(--color-border)',
  transition: 'background 0.1s',
};
