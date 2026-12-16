import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import "./Layout.css";

const MAIN_ID = "contenido";
const NAV_ID = "menu-principal";

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstRender = useRef(true);

  // On every route change: close the mobile menu, go to the top and move focus
  // to <main> so screen readers announce the new page. Skipped on first load.
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    mainRef.current?.focus();
  }, [pathname]);

  // Escape closes the mobile menu and returns focus to its button.
  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <div className="app-shell">
      <a className="skip-link" href={`#${MAIN_ID}`}>
        Saltar al contenido
      </a>

      <header className="topbar" id="top">
        <Link className="wordmark" to="/" aria-label="deployMP, inicio">
          deploy<span>MP</span>
        </Link>

        <button
          ref={menuButtonRef}
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls={NAV_ID}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="menu-toggle-icon" aria-hidden="true" />
          Menú
        </button>

        <nav
          id={NAV_ID}
          className={menuOpen ? "main-nav open" : "main-nav"}
          aria-label="Navegación principal"
        >
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>
            Plataformas
          </NavLink>
          <NavLink to="/estimate" onClick={() => setMenuOpen(false)}>
            Estimador
          </NavLink>
        </nav>

        <Link className="topbar-cta" to="/estimate">
          Estimar costos <span aria-hidden="true">↘</span>
        </Link>
      </header>

      <main id={MAIN_ID} ref={mainRef} tabIndex={-1}>
        {children}
      </main>

      <footer className="footer">
        <Link className="wordmark" to="/">
          deploy<span>MP</span>
        </Link>
        <p>Una guía de referencia. Los precios cambian: verifica siempre con cada proveedor.</p>
        <a href="#top">Volver arriba ↑</a>
      </footer>
    </div>
  );
}
