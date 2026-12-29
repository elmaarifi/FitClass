import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function SiteHeader() {
  const { member, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout(): void {
    logout();
    navigate("/login", { replace: true });
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `studio-nav-link ${isActive ? "is-active" : ""}`;

  const navigation = member?.role === "trainer"
    ? [
        { to: "/", label: "Home", end: true },
        { to: "/workouts", label: "Workouts", end: false },
        { to: "/groups", label: "Groups", end: false },
        { to: "/plans", label: "Plans", end: false },
        { to: "/members", label: "Members", end: false },
        { to: "/profile", label: "Profile", end: false },
      ]
    : [
        { to: "/", label: "Home", end: true },
        { to: "/workouts", label: "Workouts", end: false },
        { to: "/groups", label: "Groups", end: false },
        { to: "/plans", label: "Plans", end: false },
        { to: "/profile", label: "Profile", end: false },
      ];

  return (
    <header className="studio-header">
      <Link className="studio-brand" to="/" aria-label="FitClass home">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 40 40" fill="none"><path d="M9 28c2-11 7-17 20-19-1 12-7 20-20 19Z" stroke="currentColor" strokeWidth="2"/><path d="M8 32c5-10 11-15 20-22M15 22l1-7m4 3 7 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
        </span>
        <span className="flex flex-col leading-none"><span>FitClass</span><span className="brand-subtitle">MOVEMENT STUDIO</span></span>
      </Link>
      <nav className="studio-nav" aria-label="Main navigation">
        {navigation.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>{item.label}</NavLink>
        ))}
      </nav>
      {member ? (
        <div className="order-2 flex items-center gap-3 sm:order-none">
          <div className="hidden items-center gap-2 md:flex" aria-label={`Signed in as ${member.name}, ${member.role}`}>
            <span className="grid size-8 place-items-center rounded-full bg-blush-100 font-display text-xs text-sage-900" aria-hidden="true">
              {member.name.split(" ").map((part) => part[0]).join("")}
            </span>
            <div className="flex flex-col items-start leading-tight">
              <span className="max-w-36 truncate text-xs font-semibold text-sage-900">{member.name}</span>
              <span className="text-[0.65rem] font-bold uppercase tracking-wider text-sage-700">{member.role}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-sage-900/20 bg-paper px-4 py-2 text-xs font-bold text-sage-900 transition-colors hover:bg-beige focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-700"
          >
            Log out
          </button>
        </div>
      ) : (
        <p className="hidden max-w-40 text-right text-xs tracking-wide text-muted md:block">Women's Fitness Management</p>
      )}
    </header>
  );
}
