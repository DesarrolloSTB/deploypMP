import { useEffect } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { EstimatePage } from "./pages/EstimatePage";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PlatformDetailPage } from "./pages/PlatformDetailPage";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  return (
    <main>
      <ScrollToTop />
      <header className="topbar" id="top">
        <Link className="wordmark" to="/" aria-label="deployMP, inicio">
          deploy<span>MP</span>
        </Link>
        <nav aria-label="Navegación principal">
          <NavLink to="/" end>
            Plataformas
          </NavLink>
          <NavLink to="/estimate">Estimador</NavLink>
        </nav>
        <Link className="topbar-cta" to="/estimate">
          Estimar costos <span aria-hidden="true">↘</span>
        </Link>
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/estimate" element={<EstimatePage />} />
        <Route path="/platforms/:id" element={<PlatformDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <footer className="footer">
        <Link className="wordmark" to="/">deploy<span>MP</span></Link>
        <p>Una guía de referencia. Los precios cambian: verifica siempre con cada proveedor.</p>
        <a href="#top">Volver arriba ↑</a>
      </footer>
    </main>
  );
}

export default App;
