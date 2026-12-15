import React, { useState } from 'react';
import { useCategories } from '../hooks/useCategories';
import { CategoryBadge } from '../components/CategoryBadge';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

export function CategoriesPage() {
  const { categories, loading, addCategory, deleteCategory } = useCategories();
  const [newName, setNewName] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) { setError('Enter a category name'); return; }
    if (categories.some(c => c.toLowerCase() === trimmed.toLowerCase())) {
      setError('Already exists');
      return;
    }
    setAdding(true);
    setError('');
    try {
      await addCategory(trimmed);
      setNewName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div style={pageStyle}>
      <div>
        <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 4 }}>Categories</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
          Manage your saved categories. These appear in the dropdown when adding an expense.
        </p>
      </div>

      {/* Add new */}
      <Card>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Add new category</h3>
        <form onSubmit={handleAdd} style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 180 }}>
            <Input
              placeholder="e.g. Movies, Gym, Books…"
              value={newName}
              onChange={e => { setNewName(e.target.value); setError(''); }}
              error={error}
            />
          </div>
          <Button type="submit" loading={adding}>Add category</Button>
        </form>
      </Card>

      {/* List */}
      <Card padding="0">
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', fontSize: 13, color: 'var(--color-text-muted)', fontWeight: 500 }}>
          {categories.length} categor{categories.length !== 1 ? 'ies' : 'y'}
        </div>
        {loading ? (
          <div style={centerStyle}><Spinner /></div>
        ) : categories.length === 0 ? (
          <div style={{ ...centerStyle, flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: 32 }}>🏷️</span>
            <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>No categories yet</span>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {categories.map(cat => (
              <CategoryRow key={cat} name={cat} onDelete={deleteCategory} />
            ))}
          </div>
        )}
      </Card>

      <p style={{ fontSize: 12, color: 'var(--color-text-light)', textAlign: 'center' }}>
        Deleting a category doesn't affect existing expenses — they keep their category label.
      </p>
    </div>
  );
}

function CategoryRow({ name, onDelete }: { name: string; onDelete: (n: string) => Promise<void> }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    setDeleting(true);
    try { await onDelete(name); }
    catch { setDeleting(false); setConfirmDelete(false); }
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '12px 20px', borderBottom: '1px solid var(--color-border)',
    }}>
      <CategoryBadge category={name} size="md" />
      <Button
        variant={confirmDelete ? 'danger' : 'ghost'}
        size="sm"
        loading={deleting}
        onClick={handleDelete}
        onBlur={() => setTimeout(() => setConfirmDelete(false), 200)}
      >
        {confirmDelete ? 'Confirm delete' : 'Delete'}
      </Button>
    </div>
  );
}

function Spinner() {
  return <div style={{ width: 28, height: 28, border: '3px solid var(--color-border)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />;
}

const pageStyle: React.CSSProperties = {
  maxWidth: 700,
  margin: '0 auto',
  padding: '32px 16px',
  display: 'flex',
  flexDirection: 'column',
  gap: 20,
};

const centerStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40,
};
