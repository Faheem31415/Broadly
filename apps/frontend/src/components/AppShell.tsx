import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import type { Board } from '../services/boardService';
import {
  BrandMark,
  CloseIcon,
  KanbanIcon,
  LayoutGridIcon,
  LogOutIcon,
  MenuIcon,
} from './Icons';

interface AppShellProps {
  children: ReactNode;
  boards?: Board[];
  activeBoardId?: string;
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
  fullBleed?: boolean;
}

function getInitials(name?: string) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? `${parts[0]![0]}${parts[1]![0]}`.toUpperCase()
    : parts[0]!.slice(0, 2).toUpperCase();
}

export function AppShell({
  children,
  boards = [],
  activeBoardId,
  headerLeft,
  headerRight,
  fullBleed = false,
}: AppShellProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-slate-950 text-slate-300">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link
            to="/dashboard"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 text-white transition-opacity hover:opacity-90"
          >
            <span className="grid size-8 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-md shadow-indigo-500/30">
              <BrandMark className="size-4" />
            </span>
            <span className="font-display text-base font-bold tracking-tight">Boardly</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="space-y-6 p-4">
          <div>
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Workspace
            </p>
            <div className="mt-2 space-y-1">
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                  location.pathname === '/dashboard'
                    ? 'bg-indigo-600/20 text-white ring-1 ring-indigo-500/40'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <LayoutGridIcon className="size-4 text-indigo-400" />
                <span>All Boards</span>
              </Link>
            </div>
          </div>

          {boards.length > 0 && (
            <div>
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Recent Boards
              </p>
              <div className="mt-2 space-y-1">
                {boards.slice(0, 6).map((board) => {
                  const isActive = board.id === activeBoardId;
                  return (
                    <Link
                      key={board.id}
                      to={`/boards/${board.id}`}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-white/10 text-white'
                          : 'text-slate-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <KanbanIcon className={`size-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                      <span className="truncate">{board.title}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </nav>
      </div>

      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-2.5">
          <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-bold text-white">
            {getInitials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
            <p className="truncate text-xs text-slate-400">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            title="Log out"
            aria-label="Log out"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-rose-400"
          >
            <LogOutIcon className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden animate-fade-in">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-2xs transition-colors hover:bg-slate-50 lg:hidden"
              >
                <MenuIcon className="size-4" />
              </button>
              <div className="min-w-0">{headerLeft}</div>
            </div>
            {headerRight && <div className="flex shrink-0 items-center gap-2.5">{headerRight}</div>}
          </div>
        </header>

        <main className={`flex-1 ${fullBleed ? 'flex flex-col overflow-hidden' : ''}`}>
          {children}
        </main>
      </div>
    </div>
  );
}
