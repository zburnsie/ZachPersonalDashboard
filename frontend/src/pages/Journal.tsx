import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { journalApi } from '../api/journal';
import type { CreateJournalEntry } from '../types';
import styles from './Page.module.css';

export function Journal() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [form, setForm] = useState<CreateJournalEntry>({
    date: new Date().toISOString().split('T')[0],
    title: '',
    content: '',
    mood: '',
    tags: [],
  });

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['journal'],
    queryFn: () => journalApi.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: journalApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['journal'] });
      setShowForm(false);
      setForm({ date: new Date().toISOString().split('T')[0], title: '', content: '', mood: '', tags: [] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => journalApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['journal'] }),
  });

  const selectedEntry = selected != null ? entries.find((e) => e.id === selected) : null;

  if (isLoading) return <div className={styles.page}><p className={styles.loading}>Loading...</p></div>;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.heading}>Journal</h1>
        <button className={styles.primaryBtn} onClick={() => { setShowForm(true); setSelected(null); }}>
          + New Entry
        </button>
      </div>

      {showForm && (
        <form className={styles.form} onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }}>
          <div className={styles.formRow}>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={styles.input} />
            <input placeholder="Mood" value={form.mood ?? ''} onChange={(e) => setForm({ ...form, mood: e.target.value })} className={styles.input} />
          </div>
          <input placeholder="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={styles.input} />
          <textarea placeholder="Write your thoughts..." required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className={styles.textarea} rows={6} />
          <input placeholder="Tags (comma separated)" value={form.tags?.join(', ') ?? ''} onChange={(e) => setForm({ ...form, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })} className={styles.input} />
          <div className={styles.formActions}>
            <button type="button" className={styles.ghostBtn} onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className={styles.primaryBtn} disabled={createMutation.isPending}>Save</button>
          </div>
        </form>
      )}

      <div className={styles.splitLayout}>
        <div className={styles.list}>
          {entries.map((entry) => (
            <button key={entry.id} className={`${styles.listCard} ${selected === entry.id ? styles.listCardActive : ''}`} onClick={() => setSelected(entry.id)}>
              <div className={styles.listCardDate}>{new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
              <div className={styles.listCardTitle}>{entry.title}</div>
              {entry.mood && <div className={styles.listCardMood}>{entry.mood}</div>}
            </button>
          ))}
          {!entries.length && <p className={styles.empty}>No journal entries yet. Start writing!</p>}
        </div>

        {selectedEntry && (
          <div className={styles.detail}>
            <div className={styles.detailHeader}>
              <div>
                <div className={styles.detailDate}>{new Date(selectedEntry.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                <h2 className={styles.detailTitle}>{selectedEntry.title}</h2>
              </div>
              <button className={styles.deleteBtn} onClick={() => { deleteMutation.mutate(selectedEntry.id); setSelected(null); }}>Delete</button>
            </div>
            {selectedEntry.mood && <div className={styles.badge}>{selectedEntry.mood}</div>}
            <p className={styles.detailContent}>{selectedEntry.content}</p>
            {selectedEntry.tags.length > 0 && (
              <div className={styles.tags}>
                {selectedEntry.tags.map((tag) => <span key={tag} className={styles.tag}>#{tag}</span>)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
