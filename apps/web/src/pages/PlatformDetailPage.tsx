import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Platform } from "@deploypmp/core-data";
import { ErrorState, LoadingState } from "../components/Status";
import { CategoryBadge } from "../components/CategoryBadge";
import { canRetry, errorMessage } from "../lib/errors";
import { fetchPlatform } from "../lib/api";
import { formatUsd } from "../lib/format";

export function PlatformDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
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
        if (!controller.signal.aborted) {
          setError(err);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  return (
    <section className="section detail-section">
      <Link className="text-link back-link" to="/">
        <span aria-hidden="true">←</span> Volver a plataformas
      </Link>

      {loading && <LoadingState message="Cargando plataforma..." />}
      {!loading && error !== null && (
        <ErrorState
          title="No se pudo mostrar la plataforma."
          message={errorMessage(error)}
          onRetry={canRetry(error) ? () => setReloadKey((key) => key + 1) : undefined}
        />
      )}

      {platform && (
        <article className="detail-card">
          <CategoryBadge category={platform.category} />
          <h1 className="detail-title">{platform.name}</h1>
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
          <a
            className="text-link"
            href={platform.pricing.officialUrl}
            target="_blank"
            rel="noreferrer"
          >
            Ver precios oficiales <span aria-hidden="true">↗</span>
          </a>
        </article>
      )}
    </section>
  );
}
