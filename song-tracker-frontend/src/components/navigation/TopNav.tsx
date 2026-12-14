import { FiLogOut } from "react-icons/fi";
import { Link, NavLink } from "react-router";
import { useAuth } from "@/context/AuthContext";
import { getNavItems } from "./navItems";

const linkBase = "rounded-md px-3 py-2 font-medium text-sm transition-colors";
const linkInactive = "text-muted hover:bg-surface hover:text-content";
const linkActive = "bg-accent-soft text-accent";

function linkClassName({ isActive }: { isActive: boolean }) {
  return `${linkBase} ${isActive ? linkActive : linkInactive}`;
}

export function TopNav() {
  const { isLoggedIn, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 hidden border-b border-line/40 bg-page md:block">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-x-6 px-4 py-3">
        <Link className="text-lg font-bold" to="/">
          SongTracker
        </Link>
        <nav aria-label="Primary">
          <ul className="flex items-center gap-x-1">
            {getNavItems(isLoggedIn).map(({ end, label, to }) => (
              <li key={to}>
                <NavLink className={linkClassName} end={end} to={to}>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        {isLoggedIn ? (
          <button
            className={`${linkBase} ${linkInactive} flex items-center gap-x-2`}
            onClick={() => logout()}
            type="button"
          >
            <FiLogOut aria-hidden={true} />
            Log out
          </button>
        ) : (
          <NavLink className={linkClassName} to="/login">
            Log in
          </NavLink>
        )}
      </div>
    </header>
  );
}
