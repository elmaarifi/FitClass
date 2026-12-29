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
    `rounded-full px-3 py-2 text-sm font-semibold no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-700 ${isActive ? "bg-sage-200 text-sage-900" : "text-sage-700 hover:bg-sage-100"}`;

  const navigation = member?.role === "trainer"
    ? [
        { to: "/", label: "Home", end: true },
        { to: "/workouts", label: "Workouts", end: false },
        { to: "/members", label: "Members", end: false },
        { to: "/profile", label: "Profile", end: false },
      ]
    : [
        { to: "/", label: "Home", end: true },
        { to: "/workouts", label: "Workouts", end: false },
        { to: "/profile", label: "Profile", end: false },
      ];

  return (
    <header className="flex min-h-[5.75rem] flex-wrap items-center justify-between gap-3 border-b border-sage-900/10 py-4 sm:flex-nowrap">
      <Link className="inline-flex items-center gap-3 text-xl font-bold tracking-tight text-sage-900 no-underline" to="/" aria-label="FitClass home">
        <span className="grid size-9 place-items-center rounded-full bg-sage-900 font-display text-lg italic text-paper" aria-hidden="true">F</span>
        <span>FitClass</span>
      </Link>
      <nav className="order-3 flex w-full items-center justify-center gap-1 sm:order-none sm:w-auto" aria-label="Main navigation">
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
