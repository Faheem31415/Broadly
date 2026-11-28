import { Link } from 'react-router-dom';
import {
  ArrowRightIcon,
  BrandMark,
  CalendarIcon,
  CheckCircleIcon,
  KanbanIcon,
  SparklesIcon,
} from '../components/Icons';

const features = [
  {
    icon: KanbanIcon,
    title: 'Fluid Drag & Drop',
    description:
      'Reorder cards across lists and rearrange columns effortlessly with instant optimistic updates and PostgreSQL persistence.',
    accent: 'from-indigo-500 to-violet-500',
  },
  {
    icon: SparklesIcon,
    title: 'Grounded AI Summaries',
    description:
      'Generate executive board briefs backed by real backend task metrics, overdue alerts, and evidence-cited bottlenecks.',
    accent: 'from-sky-500 to-indigo-500',
  },
  {
    icon: CalendarIcon,
    title: 'Priorities & Deadlines',
    description:
      'Tag cards with custom labels, priority levels, and due dates so urgent work never slips through the cracks.',
    accent: 'from-emerald-500 to-teal-500',
  },
];

export function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Ambient Background Gradients */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.22),transparent_55%)]" />
      <div className="pointer-events-none absolute -top-40 right-0 size-[520px] rounded-full bg-violet-600/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 size-[420px] rounded-full bg-sky-500/10 blur-3xl" />

      {/* Header */}
      <header className="relative z-10 border-b border-white/10 bg-slate-950/70 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 text-white">
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/25">
              <BrandMark className="size-4.5" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">Boardly</span>
          </Link>

          <nav className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:brightness-110 active:scale-[0.98]"
            >
              <span>Get started</span>
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6 lg:pt-24">
        <div className="mx-auto max-w-3xl text-center animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-300">
            <SparklesIcon className="size-3.5 text-indigo-400" />
            <span>Kanban workspaces with AI-powered board intelligence</span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-white sm:text-6xl sm:leading-[1.08]">
            Ship projects faster with{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-sky-400 bg-clip-text text-transparent">
              clarity and momentum
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            Organize boards, lists, and cards with effortless drag-and-drop, then surface
            bottlenecks, overdue risks, and next actions in one click.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-500/30 transition-all hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]"
            >
              <span>Create free workspace</span>
              <ArrowRightIcon className="size-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-slate-200 transition-all hover:bg-white/10 active:scale-[0.98]"
            >
              <span>Sign in to your boards</span>
            </Link>
          </div>
        </div>

        {/* Product Preview Mockup */}
        <div className="mt-16 rounded-2xl border border-white/10 bg-slate-900/75 p-4 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-6 animate-fade-up">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <span className="size-3 rounded-full bg-rose-500/80" />
              <span className="size-3 rounded-full bg-amber-500/80" />
              <span className="size-3 rounded-full bg-emerald-500/80" />
              <span className="ml-3 text-xs font-medium text-slate-400">
                Product Launch Q4 — Board Workspace
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/20 px-2.5 py-1 text-xs font-semibold text-indigo-300 ring-1 ring-indigo-500/30">
              <SparklesIcon className="size-3" />
              AI Summary Ready
            </span>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              {
                col: 'To Do',
                dot: 'bg-slate-400',
                cards: [
                  { title: 'Finalize pricing tiers', tag: 'Strategy', priority: 'HIGH', tone: 'bg-rose-500/20 text-rose-300' },
                  { title: 'Write release changelog', tag: 'Docs', priority: 'LOW', tone: 'bg-emerald-500/20 text-emerald-300' },
                ],
              },
              {
                col: 'In Progress',
                dot: 'bg-amber-400',
                cards: [
                  { title: 'Optimize board drag persistence', tag: 'Frontend', priority: 'HIGH', tone: 'bg-rose-500/20 text-rose-300' },
                  { title: 'QA onboarding flow', tag: 'Testing', priority: 'MEDIUM', tone: 'bg-amber-500/20 text-amber-300' },
                ],
              },
              {
                col: 'Done',
                dot: 'bg-emerald-400',
                cards: [
                  { title: 'Auth refresh token rotation', tag: 'Security', priority: 'HIGH', tone: 'bg-emerald-500/20 text-emerald-300' },
                ],
              },
            ].map((column) => (
              <div key={column.col} className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`size-2 rounded-full ${column.dot}`} />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      {column.col}
                    </span>
                  </div>
                  <span className="rounded-md bg-white/5 px-1.5 py-0.5 text-[11px] font-semibold text-slate-400">
                    {column.cards.length}
                  </span>
                </div>
                <div className="mt-3 space-y-2.5">
                  {column.cards.map((card) => (
                    <div
                      key={card.title}
                      className="rounded-lg border border-white/10 bg-slate-900/90 p-3 transition-transform hover:-translate-y-0.5"
                    >
                      <p className="text-sm font-medium text-slate-100">{card.title}</p>
                      <div className="mt-2.5 flex items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${card.tone}`}>
                          {card.priority}
                        </span>
                        <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-medium text-indigo-300">
                          {card.tag}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Features */}
        <section className="mt-20 grid gap-6 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-indigo-500/40 hover:bg-white/[0.05]"
              >
                <div
                  className={`grid size-11 place-items-center rounded-xl bg-gradient-to-br ${feature.accent} text-white shadow-lg`}
                >
                  <Icon className="size-5" />
                </div>
                <h2 className="mt-5 font-display text-lg font-bold text-white">{feature.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{feature.description}</p>
              </article>
            );
          })}
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/10 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <CheckCircleIcon className="size-4 text-emerald-500" />
            <span>Boardly — Built for focused project execution</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/login" className="hover:text-slate-300">Sign in</Link>
            <Link to="/register" className="hover:text-slate-300">Create account</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
