import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { Platform, PlatformCategory } from "@deploypmp/core-data";
import { ComparisonTable, EMPTY_TABLE_MESSAGE } from "../components/ComparisonTable";
import { DecisionGuide } from "../components/DecisionGuide";
import { PlatformCard } from "../components/PlatformCard";
import { PlatformFilters } from "../components/PlatformFilters";
import { ErrorState, LoadingState } from "../components/Status";
import { canRetry, errorMessage } from "../lib/errors";
import { fetchPlatforms } from "../lib/api";
import {
  EMPTY_FILTERS,
  matchesSearch,
  readFilters,
  toApiParams,
  writeFilters,
  type UrlFilters
} from "../lib/filters";
import { findHost } from "../lib/host";

const host = findHost(window.location.hostname);

export function HomePage() {
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [loading, setLoading] = useState(true);
  const [platformError, setPlatformError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = readFilters(searchParams);
  // Stable string of the API filters: the effect runs again only when it changes.
  const apiQuery = toApiParams(filters).toString();

  // The search box keeps its own state so fast typing never loses letters;
  // the URL gets the text a moment later.
  const [search, setSearch] = useState(filters.q);

  const updateFilters = (next: UrlFilters) => {
    setSearch(next.q);
    setSearchParams(writeFilters(next), { replace: true, preventScrollReset: true });
  };

  // Decision guide (DEP-77): show only the recommended category and scroll to the platforms.
  const showCategory = (category: PlatformCategory) => {
    updateFilters({ ...EMPTY_FILTERS, sort: filters.sort, category });
    document.getElementById("plataformas")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    if (search === filters.q) return;
    const timer = window.setTimeout(() => {
      setSearchParams(
        (current) => writeFilters({ ...readFilters(current), q: search }),
        { replace: true, preventScrollReset: true }
      );
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search, filters.q, setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setPlatformError(null);

    fetchPlatforms(readFilters(new URLSearchParams(apiQuery)), controller.signal)
      .then(setPlatforms)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setPlatformError(error);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [apiQuery, reloadKey]);

  const visiblePlatforms = platforms.filter((platform) => matchesSearch(platform, search));

  return (
    <>
      <section className="hero" id="inicio">
        <div className="hero-content">
          <span className="pill"><span className="status-dot" /> GUÍA INDEPENDIENTE · 8 PLATAFORMAS</span>
          <h1>
            Elige dónde
            <br />
            <span>desplegar.</span>
          </h1>
          <p>
            Una comparativa clara de plataformas cloud y PaaS para que tu próxima
            decisión de infraestructura sea más sencilla.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#comparativa">
              Comparar plataformas <span aria-hidden="true">↓</span>
            </a>
            <Link className="button button-quiet" to="/estimate">
              Estimar costos
            </Link>
          </div>
          <div className="hero-footnote">
            <span>01 — Explora sus enfoques</span>
            <span>02 — Compara capacidades</span>
            <span>03 — Estima tu presupuesto</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <div className="orbit-core">
            <span>deploy</span>
            <strong>MP</strong>
          </div>
          <span className="orbit-label label-vercel">Vercel</span>
          <span className="orbit-label label-render">Render</span>
          <span className="orbit-label label-aws">AWS</span>
          <span className="orbit-label label-supabase">Supabase</span>
        </div>
      </section>

      {host && (
        <section className="intro-strip" aria-label="Dónde está desplegada esta página">
          <p>
            Estás viendo el despliegue de <strong>{host.name}</strong>.
          </p>
          <Link className="text-link" to={`/platforms/${host.slug}`}>
            Ver qué es, cuánto cuesta y cómo se compara <span aria-hidden="true">→</span>
          </Link>
        </section>
      )}

      <section className="section" id="guia" aria-labelledby="guia-title">
        <div className="section-heading">
          <div>
            <span className="eyebrow">GUÍA DE DECISIÓN</span>
            <h2 id="guia-title">¿Qué tipo de plataforma necesitas?</h2>
          </div>
          <p>
            Tres preguntas para saber si tu app encaja mejor en Jamstack, en un
            backend como servicio o en una PaaS.
          </p>
        </div>
        <DecisionGuide onShowCategory={showCategory} />
      </section>

      <section className="section" id="plataformas">
        <div className="section-heading">
          <div>
            <span className="eyebrow">01 / DIRECTORIO</span>
            <h2>Ocho formas de llevar tu app a producción.</h2>
          </div>
          <p>
            Cada plataforma resuelve un problema distinto. Descubre qué prioriza
            y para qué tipo de equipo encaja mejor.
          </p>
        </div>

        <PlatformFilters
          filters={{ ...filters, q: search }}
          onChange={updateFilters}
          onSearchChange={setSearch}
          resultCount={visiblePlatforms.length}
          loading={loading}
        />

        {loading && <LoadingState message="Cargando plataformas..." />}
        {!loading && platformError !== null && (
          <ErrorState
            title="No se pudieron cargar las plataformas."
            message={`${errorMessage(platformError)} Comprueba que el servicio esté en ejecución.`}
            onRetry={canRetry(platformError) ? () => setReloadKey((key) => key + 1) : undefined}
          />
        )}
        {!loading && platformError === null && visiblePlatforms.length === 0 && (
          <p className="notice">{EMPTY_TABLE_MESSAGE}</p>
        )}
        {platformError === null && visiblePlatforms.length > 0 && (
          <div className="platform-grid">
            {visiblePlatforms.map((platform) => (
              <PlatformCard key={platform.slug} platform={platform} />
            ))}
          </div>
        )}
      </section>

      <section className="comparison-section" id="comparativa">
        <div className="section section-inner">
          <div className="section-heading">
            <div>
              <span className="eyebrow">02 / COMPARATIVA</span>
              <h2>Capacidades de un vistazo.</h2>
            </div>
            <p>
              Una orientación inicial. La disponibilidad y los límites concretos
              dependen del plan y la región.
            </p>
          </div>
          {platformError === null && !(loading && platforms.length === 0) && (
            <ComparisonTable
              platforms={visiblePlatforms}
              sort={filters.sort}
              onSortChange={(sort) => updateFilters({ ...filters, q: search, sort })}
            />
          )}
          <p className="table-footnote">
            * Precio de entrada orientativo en USD. No representa una cotización;
            consulta el sitio oficial para límites, consumo e impuestos.
          </p>
        </div>
      </section>
    </>
  );
}
