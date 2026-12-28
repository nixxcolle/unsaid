import { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Moon, Sun, Menu, X } from "lucide-react";
import { useApp } from "../hooks/state";
export function Logo() {
  return (
    <Link className="logo" to="/">
      <svg
        className="lucide"
        viewBox="0 0 36 36"
        stroke="currentColor"
        fill="none"
        strokeLinejoin="round"
      >
        <rect x="2" y="7" width="32" height="23" rx="4" />
        <path d="M3 10L18 21L33 10M3 28L13 18M33 28L23 18" />
        <path
          d="M18 25L12 19C8 14 14 11 18 15C22 11 28 14 24 19Z"
          fill="#d8a7b1"
          stroke-width="1.3"
        />
      </svg>
      Unsaid
    </Link>
  );
}
export function Header() {
  const { data: d, update } = useApp(),
    [menu, set] = useState(false),
    [offline, status] = useState(!navigator.onLine),
    loc = useLocation();
  useEffect(() => {
    set(false);
    if (loc.hash)
      requestAnimationFrame(() =>
        document.getElementById(loc.hash.slice(1))?.scrollIntoView(),
      );
    else window.scrollTo(0, 0);
  }, [loc]);
  useEffect(() => {
    const change = () => status(!navigator.onLine);
    window.addEventListener("offline", change);
    window.addEventListener("online", change);
    return () => {
      window.removeEventListener("online", change);
      window.removeEventListener("offline", change);
    };
  }, []);
  return (
    <>
      {offline && (
        <aside className="text-center p-2">
          Offline · You can still explore and write locally.
        </aside>
      )}
      <header>
        <Logo />
        <nav className={menu ? "show" : ""}>
          <Link to="/#how">How It Works</Link>
          <NavLink to="/letters">Letters for Everyone</NavLink>
          <NavLink to="/random">Random Letter</NavLink>
          {d.logged && (
            <>
              <NavLink to="/inbox">Inbox</NavLink>
              <NavLink to="/saved">Saved</NavLink>
            </>
          )}
          <Link className="mobile" to={d.logged ? "/settings" : "/login"}>
            {d.logged ? "Settings" : "Log in"}
          </Link>
        </nav>
        <div className="row">
          <button
            aria-label="Toggle theme"
            onClick={() => update({ dark: !d.dark })}
          >
            {d.dark ? <Sun /> : <Moon />}
          </button>
          <Link className="desktop" to={d.logged ? "/settings" : "/login"}>
            {d.logged ? "Settings" : "Log in"}
          </Link>
          {d.logged ? (
            <Link
              className="profilePill row"
              to="/dashboard"
              aria-label={"Dashboard for " + d.name}
            >
              {d.photo ? <img src={d.photo} alt="" /> : <b>{d.name[0]}</b>}
              <span>{d.name.split(" ")[0]}</span>
            </Link>
          ) : (
            <Link className="btn primary" to="/register">
              Get Started
            </Link>
          )}
          <button
            className="mobile"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => set(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </>
  );
}
