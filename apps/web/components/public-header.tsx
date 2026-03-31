import Link from "next/link";

export function PublicHeader() {
  return (
    <header className="glass-panel gradient-stroke mb-8 flex flex-col gap-5 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center justify-between gap-6">
        <Link className="group inline-flex flex-col" href="/">
          <span className="text-xl font-semibold tracking-tight text-slate-950">
            Video <span className="font-display text-2xl italic text-primary transition group-hover:text-slate-950">Feed</span>
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-slate-500">Owned reference library</span>
        </Link>
      </div>
      <nav className="flex flex-wrap items-center gap-2 text-sm">
        <Link className="rounded-full px-4 py-2 font-medium text-slate-700 transition hover:bg-white/80 hover:text-slate-950" href="/">
          Discover
        </Link>
        <Link className="rounded-full px-4 py-2 font-medium text-slate-700 transition hover:bg-white/80 hover:text-slate-950" href="/search">
          Search
        </Link>
        <Link className="rounded-full px-4 py-2 font-medium text-slate-700 transition hover:bg-white/80 hover:text-slate-950" href="/admin">
          Admin
        </Link>
        <Link
          className="hidden rounded-full border border-white/80 bg-white/78 px-4 py-2 font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-white sm:inline-flex"
          href="/search?q=hook"
        >
          Find references
        </Link>
      </nav>
    </header>
  );
}
