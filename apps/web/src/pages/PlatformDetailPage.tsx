import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Platform } from "@deploypmp/core-data";
import { CategoryBadge } from "../components/CategoryBadge";
import { PlatformComparison } from "../components/PlatformComparison";
import { ErrorState, LoadingState } from "../components/Status";
import { ApiError, fetchPlatform } from "../lib/api";
import { canRetry, errorMessage } from "../lib/errors";
import { formatDate, formatUsd, formatUsdRate } from "../lib/format";
import { NotFoundPage } from "./NotFoundPage";
import "./PlatformDetailPage.css";

/**
 * Text for an included amount and its extra price (DEP-78 content review):
 * "5 GB incluidos, luego 0,15 US$ por GB", "0,007 US$ por minuto", "Sin cargo" or "No se publica".
 */
export function usageText(included: number, unit: "GB" | "minutos", extraUsd: number | null): string {
  const base = included > 0 ? `${included.toLocaleString("es")} ${unit} incluidos` : "";
  if (extraUsd === null) return base || "No se publica";
  if (extraUsd === 0) return base ? `${base}, sin cargo adicional` : "Sin cargo";
  const price = `${formatUsdRate(extraUsd)} por ${unit === "GB" ? "GB" : "minuto"}`;
  return base ? `${base}, luego ${price}` : price;
}

function PlatformDetail({
  platform,
  isHostLanding = false
}: {
  platform: Platform;
  isHostLanding?: boolean;
}) {
  const { pricing } = platform;

  return (
    <article className="platform-detail" aria-labelledby="platform-title">
      <header className="detail-header">
        <CategoryBadge category={platform.category} />
        <h1 className={isHostLanding ? "detail-title detail-title-host" : "detail-title"} id="platform-title">
          {platform.name}
        </h1>
      </header>

      <section className="detail-block" aria-labelledby="detail-what">
        <h2 id="detail-what">Qué es</h2>
        <p>{platform.whatIs}</p>
      </section>

      <section className="detail-block" aria-labelledby="detail-how">
        <h2 id="detail-how">Cómo funciona</h2>
        <p>{platform.howItWorks}</p>
      </section>

      <section className="detail-block detail-philosophy" aria-labelledby="detail-philosophy">
        <h2 id="detail-philosophy">Su filosofía</h2>
        <p>{platform.philosophy}</p>
      </section>

      <div className="detail-when">
        <section className="detail-block detail-use" aria-labelledby="detail-use">
          <h2 id="detail-use">Cuándo elegirla</h2>
          <p>{platform.bestFor}</p>
        </section>
        <section className="detail-block detail-avoid" aria-labelledby="detail-avoid">
          <h2 id="detail-avoid">Cuándo no elegirla</h2>
          <p>{platform.notFor}</p>
        </section>
      </div>

      <section className="detail-block" aria-labelledby="detail-deploy">
        <h2 id="detail-deploy">Cómo se sube una app</h2>
        <ol className="detail-list">
          {platform.deploySteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="detail-block" aria-labelledby="detail-rules">
        <h2 id="detail-rules">Reglas que debes conocer</h2>
        <ul className="detail-list">
          {platform.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </section>

      <div className="detail-columns">
        <section className="detail-block" aria-labelledby="detail-strengths">
          <h2 id="detail-strengths">Fortalezas</h2>
          <ul className="detail-list">
            {platform.strengths.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="detail-block" aria-labelledby="detail-tradeoffs">
          <h2 id="detail-tradeoffs">Compromisos</h2>
          <ul className="detail-list">
            {platform.tradeoffs.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="detail-block detail-pricing" aria-labelledby="detail-pricing">
        <h2 id="detail-pricing">Precios</h2>
        <div className="detail-prices">
          <div>
            <span>Hobby</span>
            <strong>{formatUsd(pricing.hobbyMonthlyUsd)}</strong>
            <span>/ mes</span>
          </div>
          <div>
            <span>Producción</span>
            <strong>{formatUsd(pricing.productionMonthlyUsd)}</strong>
            <span>/ mes</span>
          </div>
        </div>
        <dl className="detail-facts">
          <dt>Modelo</dt>
          <dd>{pricing.model}</dd>
          <dt>Cómputo</dt>
          <dd>{pricing.usage.compute}</dd>
          <dt>Ancho de banda</dt>
          <dd>{usageText(pricing.usage.includedBandwidthGb, "GB", pricing.usage.bandwidthGbUsd)}</dd>
          <dt>Minutos de build</dt>
          <dd>{usageText(pricing.usage.includedBuildMinutes, "minutos", pricing.usage.buildMinuteUsd)}</dd>
          <dt>Ten en cuenta</dt>
          <dd>{pricing.caveat}</dd>
        </dl>
        <p className="detail-source">
          Fuente:{" "}
          <a className="text-link" href={pricing.officialUrl} target="_blank" rel="noreferrer">
            Ver precios oficiales <span aria-hidden="true">↗</span>
            <span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
          <span className="detail-checked">Revisado el {formatDate(pricing.checkedAt)}</span>
        </p>
      </section>

      <div className="detail-actions">
        <Link className="button button-primary" to="/estimate">
          Estimar costos
        </Link>
      </div>
    </article>
  );
}

/**
 * Detail of one platform. With `slug` it ignores the route: "/" uses it to show the
 * platform that hosts the deployment (DEP-139, VITE_HOST_PLATFORM).
 */
export function PlatformDetailPage({
  slug,
  isHostLanding = false
}: {
  slug?: string;
  isHostLanding?: boolean;
} = {}) {
  const { id: routeId = "" } = useParams<{ id: string }>();
  const id = slug ?? routeId;
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setPlatform(null);

    fetchPlatform(id, controller.signal)
      .then(setPlatform)
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setError(err);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  // GET /api/platforms/:id answers 404 for an unknown slug: show the not-found page.
  if (error instanceof ApiError && error.status === 404) {
    return (
      <NotFoundPage
        title="Plataforma no encontrada."
        message={`No existe una plataforma con el identificador "${id}".`}
        linkLabel="Ver todas las plataformas"
      />
    );
  }

  return (
    <>
      <section className="section detail-section">
        {!isHostLanding && (
          <Link className="text-link back-link" to="/">
            <span aria-hidden="true">←</span> Volver a plataformas
          </Link>
        )}

        {loading && <LoadingState message="Cargando plataforma..." />}
        {!loading && error !== null && (
          <ErrorState
            title="No se pudo mostrar la plataforma."
            message={errorMessage(error)}
            onRetry={canRetry(error) ? () => setReloadKey((key) => key + 1) : undefined}
          />
        )}

        {platform && <PlatformDetail platform={platform} isHostLanding={isHostLanding} />}
      </section>
      {platform && <PlatformComparison slug={platform.slug} />}
    </>
  );
}
