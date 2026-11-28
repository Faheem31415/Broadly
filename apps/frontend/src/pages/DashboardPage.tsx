import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  ArrowRightIcon,
  CloseIcon,
  KanbanIcon,
  LayoutGridIcon,
  ListIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from '../components/Icons';
import { useAuth } from '../context/authContext';
import { boardService, type Board } from '../services/boardService';

const accentGradients = [
  'from-indigo-500 via-violet-500 to-purple-500',
  'from-sky-500 via-indigo-500 to-blue-600',
  'from-emerald-500 via-teal-500 to-cyan-500',
  'from-amber-500 via-orange-500 to-rose-500',
];

function formatDate(iso: string) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(iso));
}

export function DashboardPage() {
  const { user, accessToken } = useAuth();
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Board | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const [deletingBoard, setDeletingBoard] = useState<Board | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!accessToken) return;
    let active = true;

    boardService
      .getAll(accessToken)
      .then((result) => {
        if (active) setBoards(result.data.boards);
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : 'Unable to load boards');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [accessToken]);

  const filteredBoards = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return boards;
    return boards.filter(
      (board) =>
        board.title.toLowerCase().includes(query) ||
        (board.description ?? '').toLowerCase().includes(query),
    );
  }, [boards, search]);

  function openCreate() {
    setEditing(null);
    setTitle('');
    setDescription('');
    setShowForm(true);
  }

  function openEdit(board: Board) {
    setEditing(board);
    setTitle(board.title);
    setDescription(board.description ?? '');
    setShowForm(true);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!accessToken || !title.trim()) return;
    setError('');
    setSaving(true);
    try {
      if (editing) {
        const result = await boardService.update(
          editing.id,
          { title: title.trim(), description: description.trim() || null },
          accessToken,
        );
        setBoards((current) =>
          current.map((board) => (board.id === editing.id ? result.data.board : board)),
        );
      } else {
        const result = await boardService.create(title.trim(), description.trim() || null, accessToken);
        setBoards((current) => [result.data.board, ...current]);
      }
      setShowForm(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save board');
    } finally {
      setSaving(false);
    }
  }

  async function confirmRemoveBoard() {
    if (!accessToken || !deletingBoard) return;
    setDeleting(true);
    try {
      await boardService.remove(deletingBoard.id, accessToken);
      setBoards((current) => current.filter((item) => item.id !== deletingBoard.id));
      setDeletingBoard(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to delete board');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AppShell
      boards={boards}
      headerLeft={
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Workspace</p>
          <h1 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
            Boards
          </h1>
        </div>
      }
      headerRight={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all hover:brightness-110 active:scale-[0.98]"
        >
          <PlusIcon className="size-4" />
          <span>New board</span>
        </button>
      }
    >
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome & Controls */}
        <div className="flex flex-col gap-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Welcome back, {user?.name}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {boards.length === 0
                ? 'Create your first project board to organize lists and tasks.'
                : `You have ${boards.length} active ${boards.length === 1 ? 'board' : 'boards'} in your workspace.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64 sm:flex-initial">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Filter boards…"
                aria-label="Filter boards"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`rounded-lg p-1.5 transition-colors ${
                  viewMode === 'grid' ? 'bg-white text-indigo-600 shadow-2xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <LayoutGridIcon className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={`rounded-lg p-1.5 transition-colors ${
                  viewMode === 'list' ? 'bg-white text-indigo-600 shadow-2xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <ListIcon className="size-4" />
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              aria-label="Dismiss error"
              className="rounded-lg p-1 text-rose-500 hover:bg-rose-100"
            >
              <CloseIcon className="size-4" />
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="h-2 w-16 rounded-full bg-slate-200" />
                <div className="mt-5 h-5 w-2/3 rounded-lg bg-slate-200" />
                <div className="mt-3 h-4 w-full rounded-lg bg-slate-100" />
                <div className="mt-2 h-4 w-1/2 rounded-lg bg-slate-100" />
              </div>
            ))}
          </div>
        ) : boards.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center animate-fade-up">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
              <KanbanIcon className="size-7" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-slate-900">No boards yet</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
              Create your first project board to organize tasks into lists and track progress with AI summaries.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition-all hover:brightness-110 active:scale-[0.98]"
            >
              <PlusIcon className="size-4" />
              <span>Create your first board</span>
            </button>
          </div>
        ) : filteredBoards.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">No boards match “{search}”</p>
            <button
              type="button"
              onClick={() => setSearch('')}
              className="mt-3 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Clear search
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBoards.map((board, index) => (
              <article
                key={board.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/5 animate-fade-up"
              >
                <div className={`h-1.5 w-full bg-gradient-to-r ${accentGradients[index % accentGradients.length]}`} />
                <Link to={`/boards/${board.id}`} className="flex-1 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-slate-900 transition-colors group-hover:text-indigo-600">
                      {board.title}
                    </h3>
                    <ArrowRightIcon className="size-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-500" />
                  </div>
                  <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-relaxed text-slate-500">
                    {board.description || 'No description provided.'}
                  </p>
                </Link>

                <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-5 py-3">
                  <span className="text-xs text-slate-400">Updated {formatDate(board.updatedAt)}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(board)}
                      aria-label={`Edit ${board.title}`}
                      className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-white hover:text-indigo-600"
                    >
                      <PencilIcon className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingBoard(board)}
                      aria-label={`Delete ${board.title}`}
                      className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-white hover:text-rose-600"
                    >
                      <TrashIcon className="size-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="divide-y divide-slate-100">
              {filteredBoards.map((board, index) => (
                <div
                  key={board.id}
                  className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-slate-50/80"
                >
                  <Link to={`/boards/${board.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                    <span
                      className={`h-8 w-1.5 shrink-0 rounded-full bg-gradient-to-b ${accentGradients[index % accentGradients.length]}`}
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-display text-sm font-bold text-slate-900 hover:text-indigo-600">
                        {board.title}
                      </h3>
                      <p className="truncate text-xs text-slate-500">
                        {board.description || 'No description provided.'}
                      </p>
                    </div>
                  </Link>
                  <span className="hidden text-xs text-slate-400 sm:inline">
                    Updated {formatDate(board.updatedAt)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(board)}
                      aria-label={`Edit ${board.title}`}
                      className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-indigo-600"
                    >
                      <PencilIcon className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingBoard(board)}
                      aria-label={`Delete ${board.title}`}
                      className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-rose-600"
                    >
                      <TrashIcon className="size-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit Board Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4 backdrop-blur-xs animate-fade-in"
          onClick={() => {
            if (!saving) setShowForm(false);
          }}
        >
          <form
            onSubmit={submit}
            role="dialog"
            aria-modal="true"
            aria-labelledby="board-form-title"
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-scale-in"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="board-form-title" className="font-display text-xl font-bold text-slate-900">
                {editing ? 'Edit board' : 'Create new board'}
              </h2>
              <button
                type="button"
                disabled={saving}
                onClick={() => setShowForm(false)}
                aria-label="Close board dialog"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                Board title
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. Website Relaunch"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  required
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Description
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Optional summary of goals or scope…"
                  className="mt-1.5 min-h-24 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                disabled={saving}
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
              >
                {saving ? 'Saving…' : editing ? 'Save changes' : 'Create board'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingBoard)}
        title="Delete board"
        description={`Delete "${deletingBoard?.title ?? ''}" and all of its lists and cards? This action cannot be undone.`}
        confirmLabel="Delete board"
        loading={deleting}
        onConfirm={confirmRemoveBoard}
        onCancel={() => setDeletingBoard(null)}
      />
    </AppShell>
  );
}
