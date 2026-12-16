import { useEffect, useState } from "react";
import type { EstimateResult, Platform, PlatformCategory, PlanTier } from "@deploypmp/core-data";

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
const CATEGORIES: Array<PlatformCategory | "Todas"> = [
  "Todas",
  "Frontend",
  "PaaS",
  "Cloud",
  "Backend as a Service"
];

interface ApiResponse<T> {
  data?: T;
  error?: string;
}

async function getData<T>(path: string, signal?: AbortSignal, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, signal });
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok) {
    throw new Error(result.error ?? `La API respondió con estado ${response.status}.`);
  }
  if (result.data === undefined) {
    throw new Error("La respuesta de la API no contiene datos.");
  }

  return result.data;
}

function formatUsd(value: number): string {
  return new Intl.NumberFormat("es", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

function PlatformCard({ platform }: { platform: Platform }) {
  return (
    <article className="platform-card">
      <div className="card-heading">
        <div className="brand-mark" aria-hidden="true">
          {platform.name.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <span className="eyebrow">{platform.category}</span>
          <h3>{platform.name}</h3>
        </div>
      </div>
      <p className="card-tagline">{platform.tagline}</p>
      <div className="card-copy">
        <h4>Su filosofía</h4>
        <p>{platform.philosophy}</p>
      </div>
      <div className="card-copy">
        <h4>Cuándo elegirla</h4>
        <p>{platform.bestFor}</p>
      </div>
      <div className="card-price">
        <span>Desde</span>
        <strong>{formatUsd(platform.pricing.productionMonthlyUsd)}</strong>
        <span>/ mes · producción</span>
      </div>
      <a className="text-link" href={platform.pricing.officialUrl} target="_blank" rel="noreferrer">
        Ver precios oficiales <span aria-hidden="true">↗</span>
      </a>
    </article>
  );
}

function App() {
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [loading, setLoading] = useState(true);
  const [platformError, setPlatformError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<PlatformCategory | "Todas">("Todas");
  const [tier, setTier] = useState<PlanTier>("production");
  const [projects, setProjects] = useState(1);
  const [environments, setEnvironments] = useState(1);
  const [estimate, setEstimate] = useState<EstimateResult | null>(null);
  const [estimateError, setEstimateError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setPlatformError("");

    getData<Platform[]>("/api/platforms", controller.signal)
      .then(setPlatforms)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setPlatformError(
            error instanceof Error ? error.message : "No se pudieron cargar las plataformas."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setEstimateError("");

    getData<EstimateResult>("/api/estimate", controller.signal, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier, projects, environments })
    })
      .then(setEstimate)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setEstimateError(
            error instanceof Error ? error.message : "No se pudo calcular la estimación."
          );
        }
      });

    return () => controller.abort();
  }, [tier, projects, environments]);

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
    <main>
      <header className="topbar">
        <a className="wordmark" href="#inicio" aria-label="deployMP, inicio">
          deploy<span>MP</span>
        </a>
        <nav aria-label="Navegación principal">
          <a href="#plataformas">Plataformas</a>
          <a href="#comparativa">Comparativa</a>
          <a href="#estimador">Estimador</a>
        </nav>
        <a className="topbar-cta" href="#comparativa">
          Explorar opciones <span aria-hidden="true">↘</span>
        </a>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-content">
          <span className="pill">
            <span className="status-dot" /> GUÍA INDEPENDIENTE · 8 PLATAFORMAS
          </span>
          <h1>
            Elige dónde
            <br />
            <span>desplegar.</span>
          </h1>
          <p>
            Una comparativa clara de plataformas cloud y PaaS para que tu próxima decisión de
            infraestructura sea más sencilla.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#plataformas">
              Comparar plataformas <span aria-hidden="true">↓</span>
            </a>
            <a className="button button-quiet" href="#estimador">
              Estimar costos
            </a>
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
          <strong>Una decisión de arquitectura, no solo un precio.</strong> Compara filosofía,
          capacidades y costos de referencia en un solo lugar.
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
            Cada plataforma resuelve un problema distinto. Descubre qué prioriza y para qué tipo de
            equipo encaja mejor.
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

        {loading && <p className="notice">Cargando plataformas...</p>}
        {platformError && (
          <div className="error-box" role="alert">
            <strong>No se pudo conectar con la API.</strong>
            <span>{platformError} Comprueba que el servicio esté en ejecución.</span>
          </div>
        )}
        {!loading && !platformError && visiblePlatforms.length === 0 && (
          <p className="notice">No hay plataformas que coincidan con tu búsqueda.</p>
        )}
        {!platformError && visiblePlatforms.length > 0 && (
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
              Una orientación inicial. La disponibilidad y los límites concretos dependen del plan y
              la región.
            </p>
          </div>
          {!platformError && platforms.length > 0 && (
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
                      <td>
                        <span className="table-category">{platform.category}</span>
                      </td>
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
            * Precio de entrada orientativo en USD. No representa una cotización; consulta el sitio
            oficial para límites, consumo e impuestos.
          </p>
        </div>
      </section>

      <section className="section estimator-section" id="estimador">
        <div className="estimator-copy">
          <span className="eyebrow">03 / ESTIMADOR</span>
          <h2>Un punto de partida para tu presupuesto.</h2>
          <p>
            Compara planes de entrada según cantidad de proyectos y entornos. La estimación no
            sustituye una cotización de cada proveedor.
          </p>
          <div className="tier-switch" role="group" aria-label="Tipo de plan">
            <button
              type="button"
              className={tier === "hobby" ? "tier-option selected" : "tier-option"}
              onClick={() => setTier("hobby")}
              aria-pressed={tier === "hobby"}
            >
              Hobby
              <span>Prototipos y aprendizaje</span>
            </button>
            <button
              type="button"
              className={tier === "production" ? "tier-option selected" : "tier-option"}
              onClick={() => setTier("production")}
              aria-pressed={tier === "production"}
            >
              Producción
              <span>Planes de entrada de pago</span>
            </button>
          </div>
          <label className="range-control">
            <span>
              <strong>Proyectos</strong>
              <output>{projects}</output>
            </span>
            <input
              type="range"
              min="1"
              max="20"
              value={projects}
              onChange={(event) => setProjects(Number(event.target.value))}
            />
          </label>
          <label className="range-control">
            <span>
              <strong>Entornos por proyecto</strong>
              <output>{environments}</output>
            </span>
            <input
              type="range"
              min="1"
              max="3"
              value={environments}
              onChange={(event) => setEnvironments(Number(event.target.value))}
            />
            <small>Por ejemplo: desarrollo, QA y producción.</small>
          </label>
        </div>
        <div className="estimate-panel">
          <div className="estimate-panel-heading">
            <div>
              <span className="eyebrow">ESTIMACIÓN MENSUAL</span>
              <h3>Comparativa de planes</h3>
            </div>
            <span className="estimate-badge">USD</span>
          </div>
          {estimateError && (
            <p className="inline-error" role="alert">
              {estimateError}
            </p>
          )}
          {!estimate && !estimateError && <p className="notice">Calculando...</p>}
          {estimate && (
            <>
              <ol className="estimate-list">
                {estimate.estimates.map((row, index) => (
                  <li key={row.slug}>
                    <span className="estimate-rank">{String(index + 1).padStart(2, "0")}</span>
                    <span className="estimate-name">{row.name}</span>
                    <span className="estimate-value">{formatUsd(row.monthlyUsd)}</span>
                  </li>
                ))}
              </ol>
              <div className="estimate-assumptions">
                {estimate.assumptions.map((assumption) => (
                  <p key={assumption}>{assumption}</p>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <footer className="footer">
        <a className="wordmark" href="#inicio">
          deploy<span>MP</span>
        </a>
        <p>Una guía de referencia. Los precios cambian: verifica siempre con cada proveedor.</p>
        <a href="#inicio">Volver arriba ↑</a>
      </footer>
    </main>
  );
}

export default App;
