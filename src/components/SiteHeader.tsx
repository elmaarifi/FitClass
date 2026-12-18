import { Link, NavLink } from "react-router-dom";

export function SiteHeader() {
  return (
    <header className="flex min-h-[5.75rem] flex-wrap items-center justify-between gap-3 border-b border-sage-900/10 py-4 sm:flex-nowrap">
      <Link className="inline-flex items-center gap-3 text-xl font-bold tracking-tight text-sage-900 no-underline" to="/" aria-label="FitClass home">
        <span className="grid size-9 place-items-center rounded-full bg-sage-900 font-display text-lg italic text-paper" aria-hidden="true">F</span>
        <span>FitClass</span>
      </Link>
      <nav className="order-3 flex w-full items-center justify-center gap-1 sm:order-none sm:w-auto" aria-label="Main navigation">
        <NavLink to="/" end className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-semibold no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-700 ${isActive ? "bg-sage-200 text-sage-900" : "text-sage-700 hover:bg-sage-100"}`}>Home</NavLink>
        <NavLink to="/workouts" className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-semibold no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-700 ${isActive ? "bg-sage-200 text-sage-900" : "text-sage-700 hover:bg-sage-100"}`}>Workouts</NavLink>
        <NavLink to="/profile" className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-semibold no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-700 ${isActive ? "bg-sage-200 text-sage-900" : "text-sage-700 hover:bg-sage-100"}`}>Profile</NavLink>
      </nav>
      <p className="hidden max-w-40 text-right text-xs tracking-wide text-muted md:block">Women's Fitness Management</p>
    </header>
  );
}
