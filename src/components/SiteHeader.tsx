import { Link, NavLink } from "react-router-dom";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="FitClass home">
        <span className="brand-mark" aria-hidden="true">F</span>
        <span>FitClass</span>
      </Link>
      <nav className="site-nav" aria-label="Main navigation">
        <NavLink to="/" end className={({ isActive }) => isActive ? "is-active" : undefined}>Home</NavLink>
        <NavLink to="/workouts" className={({ isActive }) => isActive ? "is-active" : undefined}>Workouts</NavLink>
        <NavLink to="/profile" className={({ isActive }) => isActive ? "is-active" : undefined}>Profile</NavLink>
      </nav>
      <p className="community-label">Women's Fitness Management</p>
    </header>
  );
}
