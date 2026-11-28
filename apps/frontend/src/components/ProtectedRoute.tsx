import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { BrandMark } from './Icons';

function SessionLoader() {
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-slate-50 px-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.12),transparent_55%)]" />
      <div className="relative flex flex-col items-center gap-4 animate-fade-in">
        <div className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/25">
          <BrandMark className="size-6 animate-pulse" />
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
          <span className="size-2 rounded-full bg-indigo-600 animate-ping" />
          <span>Restoring your workspace…</span>
        </div>
      </div>
    </div>
  );
}

export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <SessionLoader />;
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}

export function PublicOnlyRoute() {
  const { user, loading } = useAuth();
  if (loading) return <SessionLoader />;
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}
