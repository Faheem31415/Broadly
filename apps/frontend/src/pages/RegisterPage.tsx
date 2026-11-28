import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRightIcon,
  BrandMark,
  CheckCircleIcon,
  EyeIcon,
  EyeOffIcon,
  SparklesIcon,
} from '../components/Icons';
import { useAuth } from '../context/authContext';

function getPasswordStrength(password: string) {
  let score = 0;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const strength = getPasswordStrength(password);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError('Name must be at least 2 characters');
    if (password.length < 12) return setError('Password must be at least 12 characters');
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate('/dashboard', { replace: true });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to create account');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left Branded Showcase */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(124,58,237,0.35),transparent_55%)]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 size-96 rounded-full bg-sky-500/15 blur-3xl" />

        <Link to="/" className="relative z-10 flex items-center gap-2.5 text-white">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/30">
            <BrandMark className="size-4.5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">Boardly</span>
        </Link>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-300">
            <SparklesIcon className="size-3.5" />
            <span>Built for high-velocity teams</span>
          </div>
          <h2 className="font-display text-3xl font-bold leading-tight text-white">
            Your projects, organized from day one.
          </h2>
          <p className="text-sm leading-relaxed text-slate-400">
            Create unlimited boards, structure your workflow into lists, and keep every
            deliverable visible with real-time AI board summaries.
          </p>
          <ul className="space-y-3 pt-2 text-sm text-slate-300">
            {[
              'Fast, distraction-free Kanban workspace',
              'Argon2id + rotating refresh token security',
              'Instant progress & overdue task analytics',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircleIcon className="size-4 shrink-0 text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          Boardly Workspace · Free to get started
        </p>
      </aside>

      {/* Right Form */}
      <main className="relative flex flex-col justify-center bg-slate-50 px-4 py-12 sm:px-8">
        <div className="mx-auto w-full max-w-md animate-fade-up">
          <Link to="/" className="mb-8 inline-flex items-center gap-2.5 text-slate-900 lg:hidden">
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/20">
              <BrandMark className="size-4.5" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">Boardly</span>
          </Link>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-200/50">
            <h1 className="font-display text-2xl font-bold text-slate-900">Create your account</h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Start organizing boards and tasks in seconds.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                Full name
                <input
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  placeholder="Alex Morgan"
                  required
                />
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Email address
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  placeholder="you@company.com"
                  required
                />
              </label>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Password
                  <div className="relative mt-1.5">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                      placeholder="At least 12 characters"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:text-slate-600"
                    >
                      {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                    </button>
                  </div>
                </label>

                <div className="mt-2.5 flex items-center gap-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <span
                      key={step}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        strength >= step
                          ? strength >= 4
                            ? 'bg-emerald-500'
                            : strength >= 3
                              ? 'bg-indigo-500'
                              : 'bg-amber-500'
                          : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  Use 12+ characters with upper/lowercase letters, a number, and a symbol.
                </p>
              </div>

              <button
                disabled={loading}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>{loading ? 'Creating account…' : 'Create account'}</span>
                {!loading && <ArrowRightIcon className="size-4" />}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{' '}
              <Link className="font-semibold text-indigo-600 hover:text-indigo-700" to="/login">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
