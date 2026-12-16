import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Platform, PlatformCategory } from "@deploypmp/core-data";
import { CategoryBadge } from "../components/CategoryBadge";
import { PlatformCard } from "../components/PlatformCard";
import { ErrorState, LoadingState } from "../components/Status";
import { canRetry, errorMessage } from "../lib/errors";
import { fetchPlatforms } from "../lib/api";
import { formatUsd } from "../lib/format";

const CATEGORIES: Array<PlatformCategory | "Todas"> = [
  "Todas",
  "Frontend",
  "PaaS",
  "Cloud",
  "Backend as a Service"
];

export function HomePage() {
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [loading, setLoading] = useState(true);
  const [platformError, setPlatformError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<PlatformCategory | "Todas">("Todas");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setPlatformError(null);

    fetchPlatforms(controller.signal)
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
  }, [reloadKey]);

  const normalizedSearch = search.trim().toLocaleLowerCase("es");
  const visiblePlatforms = platforms.filter((platform) => {
    const matchesCategory = category === "Todas" || platform.category === category;
    const searchableText = [
      platform.name,
      platform.tagline,
      platform.bestFor,
      platform.philosophy,
      ...platform.strengths,
      ...platform.tradeoffs
    ]
      .join(" ")
      .toLocaleLowerCase("es");
    return matchesCategory && searchableText.includes(normalizedSearch);
  });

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
            <a className="button button-primary" href="#plataformas">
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

      <section className="intro-strip" aria-label="Resumen de la comparativa">
        <p>
          <strong>Una decisión de arquitectura, no solo un precio.</strong> Compara
          filosofía, capacidades y costos de referencia en un solo lugar.
        </p>
        <span>DATOS CENTRALIZADOS · API FASTIFY</span>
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

        <div className="filters">
          <label className="search-field">
            <span aria-hidden="true">⌕</span>
            <span className="sr-only">Buscar plataformas</span>
            <input
              type="search"
              placeholder="Buscar por nombre, uso o característica..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <div className="category-filters" aria-label="Filtrar por categoría">
            {CATEGORIES.map((item) => (
              <button
                className={category === item ? "filter-chip active" : "filter-chip"}
                key={item}
                onClick={() => setCategory(item)}
                type="button"
                aria-pressed={category === item}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {loading && <LoadingState message="Cargando plataformas..." />}
        {!loading && platformError !== null && (
          <ErrorState
            title="No se pudieron cargar las plataformas."
            message={`${errorMessage(platformError)} Comprueba que el servicio esté en ejecución.`}
            onRetry={canRetry(platformError) ? () => setReloadKey((key) => key + 1) : undefined}
          />
        )}
        {!loading && platformError === null && visiblePlatforms.length === 0 && (
          <p className="notice">No hay plataformas que coincidan con tu búsqueda.</p>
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
          {platformError === null && platforms.length > 0 && (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Plataforma</th>
                    <th scope="col">Tipo</th>
                    <th scope="col">Frontend</th>
                    <th scope="col">Backend</th>
                    <th scope="col">Base de datos</th>
                    <th scope="col">Serverless</th>
                    <th scope="col">Nivel gratis</th>
                    <th scope="col">Producción desde*</th>
                  </tr>
                </thead>
                <tbody>
                  {platforms.map((platform) => (
                    <tr key={platform.slug}>
                      <th scope="row">{platform.name}</th>
                      <td><CategoryBadge category={platform.category} /></td>
                      <td>{platform.features.frontend ? "Sí" : "—"}</td>
                      <td>{platform.features.backend ? "Sí" : "—"}</td>
                      <td>{platform.features.database ? "Sí" : "—"}</td>
                      <td>{platform.features.serverless ? "Sí" : "—"}</td>
                      <td>{platform.features.freeTier ? "Sí" : "—"}</td>
                      <td className="table-price">
                        {formatUsd(platform.pricing.productionMonthlyUsd)} / mes
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
