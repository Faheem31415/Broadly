import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AppShell } from '../components/AppShell';
import { CardModal } from '../components/CardModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  CalendarIcon,
  CheckCircleIcon,
  CloseIcon,
  GripIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  TrashIcon,
} from '../components/Icons';
import { useAuth } from '../context/authContext';
import {
  boardService,
  type Board,
  type BoardDetail,
  type BoardList,
  type BoardSummary,
  type Card,
} from '../services/boardService';
import { cardService } from '../services/cardService';

interface ActiveDrag {
  type: 'card' | 'list';
  card?: Card;
  list?: BoardList;
}

function getListDotColor(title: string) {
  const lower = title.toLowerCase();
  if (/(done|complete|completed|closed|resolved|published|shipped|deployed|archive)/.test(lower)) {
    return 'bg-emerald-500';
  }
  if (/(in progress|in-progress|doing|active|working|review|testing|qa|blocked)/.test(lower)) {
    return 'bg-amber-500';
  }
  return 'bg-indigo-500';
}

function isCompletedList(title: string) {
  return /(done|complete|completed|closed|resolved|published|shipped|deployed|archive)/.test(
    title.toLowerCase(),
  );
}

function SortableCard({
  card,
  list,
  todayIso,
  onOpen,
}: {
  card: Card;
  list: BoardList;
  todayIso: string;
  onOpen: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: 'card', card, listId: list.id },
  });

  const isOverdue = Boolean(
    card.dueDate &&
      !isCompletedList(list.title) &&
      card.dueDate.slice(0, 10) < todayIso,
  );

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`group rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs transition-all hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5 ${
        isDragging ? 'opacity-35 ring-2 ring-indigo-400' : ''
      }`}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag ${card.title}`}
          className="mt-0.5 cursor-grab touch-none rounded-md p-0.5 text-slate-300 transition-colors hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing"
        >
          <GripIcon className="size-4" />
        </button>
        <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
          <h3 className="text-sm font-semibold leading-snug text-slate-900 transition-colors group-hover:text-indigo-700">
            {card.title}
          </h3>
          {card.description && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
              {card.description}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide ${
                card.priority === 'HIGH'
                  ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80'
                  : card.priority === 'LOW'
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80'
                    : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/80'
              }`}
            >
              {card.priority}
            </span>
            {card.labels.map((label) => (
              <span
                key={label}
                className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700"
              >
                {label}
              </span>
            ))}
            {card.dueDate && (
              <time
                dateTime={card.dueDate}
                className={`ml-auto inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  isOverdue ? 'bg-rose-50 text-rose-700' : 'text-slate-500'
                }`}
              >
                <CalendarIcon className="size-3" />
                {new Intl.DateTimeFormat(undefined, {
                  month: 'short',
                  day: 'numeric',
                  timeZone: 'UTC',
                }).format(new Date(card.dueDate))}
              </time>
            )}
          </div>
        </button>
      </div>
    </div>
  );
}

function CardPreview({ card }: { card: Card }) {
  return (
    <div className="w-72 rotate-2 rounded-xl border border-indigo-300 bg-white p-3.5 shadow-2xl ring-2 ring-indigo-500/20">
      <h3 className="text-sm font-semibold text-slate-900">{card.title}</h3>
      {card.description && (
        <p className="mt-1 line-clamp-2 text-xs text-slate-500">{card.description}</p>
      )}
    </div>
  );
}

function SortableList({
  list,
  visibleCards,
  todayIso,
  onRename,
  onDelete,
  onOpenCard,
  onAddCard,
}: {
  list: BoardList;
  visibleCards: Card[];
  todayIso: string;
  onRename: () => void;
  onDelete: () => void;
  onOpenCard: (card: Card) => void;
  onAddCard: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: list.id,
    data: { type: 'list', list },
  });

  return (
    <section
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex w-80 shrink-0 flex-col rounded-2xl border border-slate-200/80 bg-slate-100/85 p-3 shadow-2xs ${
        isDragging ? 'opacity-35 ring-2 ring-indigo-400' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-1 py-0.5">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Drag list ${list.title}`}
            className="cursor-grab touch-none rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 active:cursor-grabbing"
          >
            <GripIcon className="size-4" />
          </button>
          <span className={`size-2 shrink-0 rounded-full ${getListDotColor(list.title)}`} />
          <h2 className="truncate font-display text-sm font-bold text-slate-800">{list.title}</h2>
          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            {visibleCards.length}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={onRename}
            aria-label={`Rename ${list.title}`}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white hover:text-indigo-600"
          >
            <PencilIcon className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${list.title}`}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white hover:text-rose-600"
          >
            <TrashIcon className="size-3.5" />
          </button>
        </div>
      </div>

      <SortableContext
        items={visibleCards.map((card) => card.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="mt-3 min-h-10 space-y-2.5">
          {visibleCards.map((card) => (
            <SortableCard
              key={card.id}
              card={card}
              list={list}
              todayIso={todayIso}
              onOpen={() => onOpenCard(card)}
            />
          ))}
        </div>
      </SortableContext>

      <button
        type="button"
        onClick={onAddCard}
        className="mt-3 inline-flex w-full items-center gap-1.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-500 transition-colors hover:bg-white hover:text-indigo-600"
      >
        <PlusIcon className="size-3.5" />
        <span>Add card</span>
      </button>
    </section>
  );
}

export function BoardDragPage() {
  const { boardId } = useParams();
  const { accessToken } = useAuth();
  const [boards, setBoards] = useState<Board[]>([]);
  const [board, setBoard] = useState<BoardDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [cardSearch, setCardSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL');

  const [newListTitle, setNewListTitle] = useState('');
  const [editingList, setEditingList] = useState<BoardList | null>(null);
  const [listTitle, setListTitle] = useState('');
  const [deletingList, setDeletingList] = useState<BoardList | null>(null);
  const [deletingListLoading, setDeletingListLoading] = useState(false);

  const [modalCard, setModalCard] = useState<Card | null>(null);
  const [modalList, setModalList] = useState<BoardList | null>(null);
  const [activeDrag, setActiveDrag] = useState<ActiveDrag | null>(null);
  const boardBeforeDrag = useRef<BoardDetail | null>(null);

  const [summary, setSummary] = useState<BoardSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState('');
  const [todayIso] = useState(() => new Date().toISOString().slice(0, 10));

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    if (!accessToken || !boardId) return;
    let active = true;

    Promise.all([
      boardService.getById(boardId, accessToken),
      boardService.getAll(accessToken).catch(() => ({ data: { boards: [] } })),
    ])
      .then(([boardRes, boardsRes]) => {
        if (!active) return;
        setBoard(boardRes.data.board);
        setBoards(boardsRes.data.boards);
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : 'Unable to load board');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [accessToken, boardId]);

  const filterCard = useMemo(() => {
    const query = cardSearch.trim().toLowerCase();
    return (card: Card) => {
      if (priorityFilter !== 'ALL' && card.priority !== priorityFilter) return false;
      if (!query) return true;
      return (
        card.title.toLowerCase().includes(query) ||
        (card.description ?? '').toLowerCase().includes(query) ||
        card.labels.some((label) => label.toLowerCase().includes(query))
      );
    };
  }, [cardSearch, priorityFilter]);

  async function addList(event: FormEvent) {
    event.preventDefault();
    if (!accessToken || !boardId || !newListTitle.trim()) return;
    try {
      const result = await boardService.createList(boardId, newListTitle.trim(), accessToken);
      setBoard((current) =>
        current ? { ...current, lists: [...current.lists, { ...result.data.list, cards: [] }] } : current,
      );
      setNewListTitle('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to create list');
    }
  }

  function openRename(list: BoardList) {
    setEditingList(list);
    setListTitle(list.title);
  }

  async function renameList(event: FormEvent) {
    event.preventDefault();
    if (!accessToken || !editingList || !listTitle.trim()) return;
    try {
      const result = await boardService.updateList(editingList.id, listTitle.trim(), accessToken);
      setBoard((current) =>
        current
          ? {
              ...current,
              lists: current.lists.map((list) =>
                list.id === editingList.id ? { ...list, title: result.data.list.title } : list,
              ),
            }
          : current,
      );
      setEditingList(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to rename list');
    }
  }

  async function confirmRemoveList() {
    if (!accessToken || !deletingList) return;
    setDeletingListLoading(true);
    try {
      await boardService.removeList(deletingList.id, accessToken);
      setBoard((current) =>
        current ? { ...current, lists: current.lists.filter((item) => item.id !== deletingList.id) } : current,
      );
      setDeletingList(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to delete list');
    } finally {
      setDeletingListLoading(false);
    }
  }

  async function saveCard(input: {
    title: string;
    description: string | null;
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    dueDate: string | null;
    labels: string[];
  }) {
    if (!accessToken || !modalList) return;
    if (modalCard) {
      const result = await cardService.update(modalCard.id, input, accessToken);
      setBoard((current) =>
        current
          ? {
              ...current,
              lists: current.lists.map((list) =>
                list.id === modalList.id
                  ? {
                      ...list,
                      cards: (list.cards ?? []).map((card) =>
                        card.id === modalCard.id ? result.data.card : card,
                      ),
                    }
                  : list,
              ),
            }
          : current,
      );
    } else {
      const result = await cardService.create(modalList.id, input, accessToken);
      setBoard((current) =>
        current
          ? {
              ...current,
              lists: current.lists.map((list) =>
                list.id === modalList.id
                  ? { ...list, cards: [...(list.cards ?? []), result.data.card] }
                  : list,
              ),
            }
          : current,
      );
    }
  }

  async function deleteModalCard() {
    if (!accessToken || !modalCard) return;
    await cardService.remove(modalCard.id, accessToken);
    setBoard((current) =>
      current
        ? {
            ...current,
            lists: current.lists.map((list) => ({
              ...list,
              cards: (list.cards ?? []).filter((card) => card.id !== modalCard.id),
            })),
          }
        : current,
    );
    setModalCard(null);
    setModalList(null);
  }

  function findListForCard(current: BoardDetail, cardId: string) {
    return current.lists.find((list) => (list.cards ?? []).some((card) => card.id === cardId));
  }

  function handleDragStart(event: DragStartEvent) {
    if (!board) return;
    boardBeforeDrag.current = structuredClone(board);
    const type = event.active.data.current?.type;
    if (type === 'card') {
      const card = event.active.data.current?.card as Card;
      setActiveDrag({ type: 'card', card });
    } else if (type === 'list') {
      const list = event.active.data.current?.list as BoardList;
      setActiveDrag({ type: 'list', list });
    }
  }

  function handleDragOver(event: DragOverEvent) {
    if (!board || event.active.data.current?.type !== 'card' || !event.over) return;
    const over = event.over;
    const cardId = String(event.active.id);
    const overType = over.data.current?.type;

    setBoard((current) => {
      if (!current) return current;
      const sourceList = findListForCard(current, cardId);
      if (!sourceList) return current;

      let destinationListId = '';
      if (overType === 'card') destinationListId = String(over.data.current?.listId);
      else if (overType === 'list') destinationListId = String(over.id);
      if (!destinationListId) return current;

      const destinationList = current.lists.find((list) => list.id === destinationListId);
      if (!destinationList || sourceList.id === destinationListId) return current;

      const card = (sourceList.cards ?? []).find((item) => item.id === cardId);
      if (!card) return current;

      const lists = current.lists.map((list) => {
        if (list.id === sourceList.id) {
          return { ...list, cards: (list.cards ?? []).filter((item) => item.id !== cardId) };
        }
        return list;
      });

      const targetListIndex = lists.findIndex((list) => list.id === destinationListId);
      const destinationCards = [...(lists[targetListIndex]!.cards ?? [])];
      let insertIndex = destinationCards.length;
      if (overType === 'card') {
        const overIndex = destinationCards.findIndex((item) => item.id === String(over.id));
        if (overIndex >= 0) insertIndex = overIndex;
      }
      destinationCards.splice(insertIndex, 0, { ...card, listId: destinationListId });
      lists[targetListIndex] = { ...lists[targetListIndex]!, cards: destinationCards };

      return { ...current, lists };
    });
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveDrag(null);
    const previous = boardBeforeDrag.current;
    boardBeforeDrag.current = null;

    if (!board || !boardId || !accessToken) {
      if (previous) setBoard(previous);
      return;
    }
    if (!event.over) {
      if (previous) setBoard(previous);
      return;
    }

    const activeType = event.active.data.current?.type;

    if (activeType === 'list') {
      const over = event.over;
      const fromIndex = board.lists.findIndex((list) => list.id === String(event.active.id));
      const toIndex = board.lists.findIndex((list) => list.id === String(over.id));
      if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;

      const reordered = arrayMove(board.lists, fromIndex, toIndex).map((list, position) => ({
        ...list,
        position,
      }));
      setBoard((current) => (current ? { ...current, lists: reordered } : current));

      try {
        await boardService.reorderLists(
          boardId,
          reordered.map((list) => ({ listId: list.id, position: list.position })),
          accessToken,
        );
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : 'Unable to save list order');
        if (previous) setBoard(previous);
      }
      return;
    }

    if (activeType === 'card') {
      const cardId = String(event.active.id);
      const overId = String(event.over.id);
      const overType = event.over.data.current?.type;
      let reordered = {
        ...board,
        lists: board.lists.map((list) => ({ ...list, cards: [...(list.cards ?? [])] })),
      };
      const sourceList = findListForCard(reordered, cardId);
      if (!sourceList) return;

      let destinationList = sourceList;
      if (overType === 'card') destinationList = findListForCard(reordered, overId) ?? sourceList;
      else if (overType === 'list') {
        destinationList = reordered.lists.find((list) => list.id === overId) ?? sourceList;
      }

      const sourceCards = [...(sourceList.cards ?? [])];
      const cardIndex = sourceCards.findIndex((card) => card.id === cardId);
      if (cardIndex < 0) return;

      if (sourceList.id === destinationList.id) {
        const toIndex =
          overType === 'card'
            ? sourceCards.findIndex((card) => card.id === overId)
            : sourceCards.length - 1;
        if (toIndex >= 0 && cardIndex !== toIndex) {
          const moved = arrayMove(sourceCards, cardIndex, toIndex);
          reordered = {
            ...reordered,
            lists: reordered.lists.map((list) =>
              list.id === sourceList.id ? { ...list, cards: moved } : list,
            ),
          };
        }
      } else {
        const [card] = sourceCards.splice(cardIndex, 1);
        const destinationCards = [...(destinationList.cards ?? [])];
        const targetIndex =
          overType === 'card'
            ? destinationCards.findIndex((item) => item.id === overId)
            : destinationCards.length;
        destinationCards.splice(
          targetIndex < 0 ? destinationCards.length : targetIndex,
          0,
          { ...card!, listId: destinationList.id },
        );
        reordered = {
          ...reordered,
          lists: reordered.lists.map((list) => {
            if (list.id === sourceList.id) return { ...list, cards: sourceCards };
            if (list.id === destinationList.id) return { ...list, cards: destinationCards };
            return list;
          }),
        };
      }

      reordered = {
        ...reordered,
        lists: reordered.lists.map((list) => ({
          ...list,
          cards: (list.cards ?? []).map((card, position) => ({
            ...card,
            listId: list.id,
            position,
          })),
        })),
      };
      const items = reordered.lists.flatMap((list) =>
        (list.cards ?? []).map((card) => ({
          cardId: card.id,
          listId: list.id,
          position: card.position,
        })),
      );

      setBoard(reordered);
      try {
        await boardService.reorderCards(boardId, items, accessToken);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : 'Unable to save card order');
        if (previous) setBoard(previous);
      }
    }
  }

  function handleDragCancel() {
    if (boardBeforeDrag.current) setBoard(boardBeforeDrag.current);
    boardBeforeDrag.current = null;
    setActiveDrag(null);
  }

  async function generateSummary() {
    if (!accessToken || !boardId || summaryLoading) return;
    setSummaryLoading(true);
    setSummaryError('');
    try {
      const result = await boardService.generateSummary(boardId, accessToken);
      setSummary(result.data);
    } catch (caught) {
      setSummaryError(caught instanceof Error ? caught.message : 'Unable to generate AI summary');
    } finally {
      setSummaryLoading(false);
    }
  }

  return (
    <AppShell
      boards={boards}
      activeBoardId={boardId}
      fullBleed
      headerLeft={
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-indigo-600"
          >
            <ArrowLeftIcon className="size-3.5" />
            <span className="hidden sm:inline">Boards</span>
          </Link>
          <div className="min-w-0">
            <h1 className="truncate font-display text-base font-bold text-slate-900 sm:text-lg">
              {board?.title ?? 'Loading board…'}
            </h1>
          </div>
        </div>
      }
      headerRight={
        <button
          type="button"
          onClick={() => void generateSummary()}
          disabled={summaryLoading || !board}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
        >
          <SparklesIcon className={`size-4 ${summaryLoading ? 'animate-spin' : ''}`} />
          <span>{summaryLoading ? 'Analyzing…' : summary ? 'Refresh AI Summary' : 'AI Summary'}</span>
        </button>
      }
    >
      {loading ? (
        <div className="flex gap-4 overflow-x-auto p-6">
          {[1, 2, 3].map((col) => (
            <div
              key={col}
              className="h-80 w-80 shrink-0 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="h-5 w-1/2 rounded-lg bg-slate-200" />
              <div className="mt-4 h-20 rounded-xl bg-slate-100" />
              <div className="mt-3 h-20 rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-1 flex-col overflow-y-auto">
          {/* Board Toolbar */}
          <div className="border-b border-slate-200/70 bg-white/60 px-4 py-3 sm:px-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <p className="text-sm text-slate-500">
                {board?.description || 'Drag cards between lists or click any card to edit details.'}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 sm:w-52 sm:flex-initial">
                  <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={cardSearch}
                    onChange={(event) => setCardSearch(event.target.value)}
                    placeholder="Filter cards…"
                    aria-label="Filter cards"
                    className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none transition-all focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>

                <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-xs font-semibold">
                  {(['ALL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setPriorityFilter(level)}
                      className={`rounded-lg px-2.5 py-1 transition-colors ${
                        priorityFilter === level
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {level === 'ALL' ? 'All' : level.charAt(0) + level.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 sm:mx-6"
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

          {/* Kanban Canvas */}
          {board && (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
              onDragCancel={handleDragCancel}
            >
              <div className="board-scroll flex-1 overflow-x-auto px-4 py-6 sm:px-6">
                <div className="flex items-start gap-4">
                  <SortableContext
                    items={board.lists.map((list) => list.id)}
                    strategy={horizontalListSortingStrategy}
                  >
                    {board.lists.map((list) => (
                      <SortableList
                        key={list.id}
                        list={list}
                        visibleCards={(list.cards ?? []).filter(filterCard)}
                        todayIso={todayIso}
                        onRename={() => openRename(list)}
                        onDelete={() => setDeletingList(list)}
                        onOpenCard={(card) => {
                          setModalCard(card);
                          setModalList(list);
                        }}
                        onAddCard={() => {
                          setModalCard(null);
                          setModalList(list);
                        }}
                      />
                    ))}
                  </SortableContext>

                  <form
                    onSubmit={addList}
                    className="w-80 shrink-0 rounded-2xl border border-dashed border-slate-300 bg-white/80 p-3.5 transition-colors focus-within:border-indigo-400 focus-within:bg-white"
                  >
                    <input
                      value={newListTitle}
                      onChange={(event) => setNewListTitle(event.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                      placeholder="New list title…"
                    />
                    <button className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition-all hover:bg-indigo-600 active:scale-[0.98]">
                      <PlusIcon className="size-3.5" />
                      <span>Add list</span>
                    </button>
                  </form>
                </div>
              </div>

              <DragOverlay>
                {activeDrag?.card ? (
                  <CardPreview card={activeDrag.card} />
                ) : activeDrag?.list ? (
                  <div className="w-80 rounded-2xl border border-indigo-300 bg-slate-100 p-4 shadow-2xl">
                    <h2 className="font-display text-sm font-bold text-slate-800">
                      {activeDrag.list.title}
                    </h2>
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          )}

          {/* AI Board Summary Section */}
          {board && (
            <section className="mx-4 mb-8 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:mx-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-md shadow-indigo-500/20">
                    <SparklesIcon className="size-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      AI Board Intelligence
                    </h2>
                    <p className="text-xs text-slate-500">
                      Executive summary grounded in live board statistics and due dates
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void generateSummary()}
                  disabled={summaryLoading}
                  className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 transition-all hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <SparklesIcon className={`size-3.5 ${summaryLoading ? 'animate-spin' : ''}`} />
                  <span>
                    {summaryLoading
                      ? 'Generating…'
                      : summary
                        ? 'Regenerate Summary'
                        : 'Generate Summary'}
                  </span>
                </button>
              </div>

              {summaryError && (
                <div
                  role="alert"
                  className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
                >
                  <span>{summaryError}</span>
                  <button
                    type="button"
                    onClick={() => void generateSummary()}
                    disabled={summaryLoading}
                    className="shrink-0 font-semibold underline hover:text-rose-800"
                  >
                    Retry
                  </button>
                </div>
              )}

              {summaryLoading && !summary && (
                <div className="mt-5 grid gap-4 md:grid-cols-3">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="h-28 animate-pulse rounded-xl bg-slate-100" />
                  ))}
                </div>
              )}

              {!summaryLoading && !summary && !summaryError && (
                <p className="mt-5 text-sm text-slate-500">
                  Click <strong>Generate Summary</strong> to analyze completion progress, surface
                  overdue or high-priority tasks, and review recommended next actions.
                </p>
              )}

              {summary && (
                <div className="mt-5 grid gap-4 md:grid-cols-2 animate-fade-up">
                  <article className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 md:col-span-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Project Overview
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">{summary.overview}</p>
                  </article>

                  <article className="rounded-xl border border-slate-200/80 p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Progress Metrics
                      </h3>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        {summary.progress.completionPercentage}% complete
                      </span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
                        style={{ width: `${summary.progress.completionPercentage}%` }}
                      />
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2.5 text-sm">
                      <div className="rounded-lg bg-slate-50 p-2.5">
                        <span className="text-xs text-slate-500">Total tasks</span>
                        <p className="font-display text-lg font-bold text-slate-900">
                          {summary.progress.totalTasks}
                        </p>
                      </div>
                      <div className="rounded-lg bg-emerald-50/70 p-2.5">
                        <span className="text-xs text-emerald-700">Completed</span>
                        <p className="font-display text-lg font-bold text-emerald-700">
                          {summary.progress.completed}
                        </p>
                      </div>
                      <div className="rounded-lg bg-amber-50/70 p-2.5">
                        <span className="text-xs text-amber-700">In progress</span>
                        <p className="font-display text-lg font-bold text-amber-700">
                          {summary.progress.inProgress}
                        </p>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2.5">
                        <span className="text-xs text-slate-500">Pending</span>
                        <p className="font-display text-lg font-bold text-slate-900">
                          {summary.progress.pending}
                        </p>
                      </div>
                    </div>
                  </article>

                  <article className="rounded-xl border border-slate-200/80 p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      High-Priority Tasks
                    </h3>
                    {summary.highPriorityTasks.length === 0 ? (
                      <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
                        <CheckCircleIcon className="size-4 text-emerald-500" />
                        <span>No unfinished high-priority tasks.</span>
                      </div>
                    ) : (
                      <ul className="mt-3 space-y-2">
                        {summary.highPriorityTasks.map((task) => (
                          <li
                            key={task.title}
                            className="flex items-center justify-between gap-2 rounded-lg border border-rose-200/70 bg-rose-50/70 px-3 py-2 text-sm text-rose-900"
                          >
                            <strong className="truncate font-semibold">{task.title}</strong>
                            {task.dueDate && (
                              <span className="shrink-0 text-xs font-medium text-rose-700">
                                Due {task.dueDate}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>

                  <article className="rounded-xl border border-slate-200/80 p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Overdue Tasks
                    </h3>
                    {summary.overdueTasks.length === 0 ? (
                      <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
                        <CheckCircleIcon className="size-4 text-emerald-500" />
                        <span>No overdue tasks.</span>
                      </div>
                    ) : (
                      <ul className="mt-3 space-y-2">
                        {summary.overdueTasks.map((task) => (
                          <li
                            key={task.title}
                            className="flex items-center justify-between gap-2 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-sm text-amber-900"
                          >
                            <strong className="truncate font-semibold">{task.title}</strong>
                            <span className="shrink-0 text-xs font-medium text-amber-700">
                              Due {task.dueDate}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>

                  <article className="rounded-xl border border-slate-200/80 p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Potential Bottlenecks
                    </h3>
                    {summary.bottlenecks.length === 0 ? (
                      <p className="mt-3 text-sm text-slate-500">
                        No supported bottlenecks identified.
                      </p>
                    ) : (
                      <ul className="mt-3 space-y-3">
                        {summary.bottlenecks.map((item, index) => (
                          <li
                            key={`${item.issue}-${index}`}
                            className="rounded-lg border border-slate-200/70 bg-slate-50/70 p-3 text-sm"
                          >
                            <div className="flex items-start gap-2">
                              <AlertTriangleIcon className="mt-0.5 size-4 shrink-0 text-amber-500" />
                              <div>
                                <strong className="font-semibold text-slate-900">{item.issue}</strong>
                                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                  {item.evidence}
                                </p>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>

                  <article className="rounded-xl border border-slate-200/80 p-4 md:col-span-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Recommended Next Actions
                    </h3>
                    {summary.recommendedActions.length === 0 ? (
                      <p className="mt-3 text-sm text-slate-500">No recommendations available.</p>
                    ) : (
                      <ol className="mt-3 grid gap-2 sm:grid-cols-2">
                        {summary.recommendedActions.map((action, index) => (
                          <li
                            key={`${action}-${index}`}
                            className="flex items-start gap-2.5 rounded-lg border border-indigo-100 bg-indigo-50/40 p-3 text-sm text-slate-700"
                          >
                            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-indigo-600 text-[11px] font-bold text-white">
                              {index + 1}
                            </span>
                            <span>{action}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </article>
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* Rename List Modal */}
      {editingList && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4 backdrop-blur-xs animate-fade-in"
          onClick={() => setEditingList(null)}
        >
          <form
            onSubmit={renameList}
            role="dialog"
            aria-modal="true"
            aria-labelledby="rename-list-title"
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-scale-in"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="rename-list-title" className="font-display text-lg font-bold text-slate-900">
                Rename list
              </h2>
              <button
                type="button"
                onClick={() => setEditingList(null)}
                aria-label="Close rename dialog"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>
            <input
              value={listTitle}
              onChange={(event) => setListTitle(event.target.value)}
              className="mt-4 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              required
            />
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingList(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 hover:brightness-110">
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {modalList && (
        <CardModal
          card={modalCard}
          listTitle={modalList.title}
          onClose={() => {
            setModalCard(null);
            setModalList(null);
          }}
          onSave={saveCard}
          onDelete={modalCard ? deleteModalCard : undefined}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingList)}
        title="Delete list"
        description={`Delete "${deletingList?.title ?? ''}" and all cards inside it?`}
        confirmLabel="Delete list"
        loading={deletingListLoading}
        onConfirm={confirmRemoveList}
        onCancel={() => setDeletingList(null)}
      />
    </AppShell>
  );
}
