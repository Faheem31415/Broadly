import { useEffect, useState, type FormEvent } from 'react';
import type { Card } from '../services/boardService';
import { ConfirmDialog } from './ConfirmDialog';
import { CalendarIcon, CloseIcon, PlusIcon, TrashIcon } from './Icons';

interface Props {
  card?: Card | null;
  listTitle: string;
  onClose: () => void;
  onSave: (input: {
    title: string;
    description: string | null;
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    dueDate: string | null;
    labels: string[];
  }) => Promise<void>;
  onDelete?: () => Promise<void>;
}

const priorities: Array<{ value: 'LOW' | 'MEDIUM' | 'HIGH'; label: string; active: string }> = [
  { value: 'LOW', label: 'Low', active: 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/20' },
  { value: 'MEDIUM', label: 'Medium', active: 'border-amber-500 bg-amber-50 text-amber-700 ring-2 ring-amber-500/20' },
  { value: 'HIGH', label: 'High', active: 'border-rose-500 bg-rose-50 text-rose-700 ring-2 ring-rose-500/20' },
];

export function CardModal({ card, listTitle, onClose, onSave, onDelete }: Props) {
  const [title, setTitle] = useState(card?.title ?? '');
  const [description, setDescription] = useState(card?.description ?? '');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>(card?.priority ?? 'MEDIUM');
  const [dueDate, setDueDate] = useState(card?.dueDate ? card.dueDate.slice(0, 10) : '');
  const [labels, setLabels] = useState(card?.labels ?? []);
  const [labelInput, setLabelInput] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving && !confirmDelete) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [saving, confirmDelete, onClose]);

  function addLabel() {
    const value = labelInput.trim();
    if (value && !labels.includes(value) && labels.length < 20) {
      setLabels((current) => [...current, value]);
    }
    setLabelInput('');
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return setError('Card title is required');
    setSaving(true);
    setError('');
    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || null,
        priority,
        dueDate: dueDate ? new Date(`${dueDate}T12:00:00.000Z`).toISOString() : null,
        labels,
      });
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save card');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!onDelete) return;
    setSaving(true);
    setError('');
    try {
      await onDelete();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to delete card');
      setConfirmDelete(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div
        className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4 backdrop-blur-xs animate-fade-in"
        onClick={() => {
          if (!saving) onClose();
        }}
      >
        <form
          onSubmit={submit}
          role="dialog"
          aria-modal="true"
          aria-labelledby="card-modal-title"
          className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-scale-in"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                {listTitle}
              </span>
              <h2 id="card-modal-title" className="mt-2 font-display text-xl font-bold text-slate-900">
                {card ? 'Edit card' : 'Create new card'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close card dialog"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <CloseIcon className="size-4" />
            </button>
          </div>

          {error && (
            <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="mt-5 space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              Title
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Finalize API error handling"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                required
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Description
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Add context, acceptance criteria, or links…"
                className="mt-1.5 min-h-24 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <span className="block text-sm font-medium text-slate-700">Priority</span>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {priorities.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setPriority(item.value)}
                      className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all ${
                        priority === item.value
                          ? item.active
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block text-sm font-medium text-slate-700">
                <span className="flex items-center gap-1.5">
                  <CalendarIcon className="size-3.5 text-slate-400" />
                  <span>Due date</span>
                </span>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </label>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700">Labels</span>
              <div className="mt-1.5 flex gap-2">
                <input
                  value={labelInput}
                  onChange={(event) => setLabelInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      addLabel();
                    }
                  }}
                  className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  placeholder="Type a label and press Enter"
                />
                <button
                  type="button"
                  onClick={addLabel}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                >
                  <PlusIcon className="size-3.5" />
                  <span>Add</span>
                </button>
              </div>
              {labels.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {labels.map((label) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/70"
                    >
                      <span>{label}</span>
                      <button
                        type="button"
                        onClick={() => setLabels((current) => current.filter((item) => item !== label))}
                        aria-label={`Remove ${label} label`}
                        className="rounded-full p-0.5 text-indigo-400 transition-colors hover:bg-indigo-100 hover:text-indigo-700"
                      >
                        <CloseIcon className="size-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
            <div>
              {card && onDelete && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-60"
                >
                  <TrashIcon className="size-4" />
                  <span>Delete card</span>
                </button>
              )}
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                disabled={saving}
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
              >
                {saving ? 'Saving…' : card ? 'Save changes' : 'Create card'}
              </button>
            </div>
          </div>
        </form>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete card"
        description={`Are you sure you want to permanently delete "${card?.title ?? 'this card'}"?`}
        confirmLabel="Delete card"
        loading={saving}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
