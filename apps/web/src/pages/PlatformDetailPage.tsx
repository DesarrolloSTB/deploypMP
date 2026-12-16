import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Platform } from "@repo/core-data";
import { getData } from "../lib/api";
import { formatUsd } from "../lib/format";

export function PlatformDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setPlatform(null);

    getData<Platform>(`/api/platforms/${encodeURIComponent(id)}`, controller.signal)
      .then(setPlatform)
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "No se pudo cargar la plataforma.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id]);

  return (
    <section className="section detail-section">
      <Link className="text-link back-link" to="/">
        <span aria-hidden="true">←</span> Volver a plataformas
      </Link>

      {loading && <p className="notice">Cargando plataforma...</p>}
      {error && (
        <div className="error-box" role="alert">
          <strong>No se pudo mostrar la plataforma.</strong>
          <span>{error}</span>
        </div>
      )}

      {platform && (
        <article className="detail-card">
          <span className="eyebrow">{platform.category}</span>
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
