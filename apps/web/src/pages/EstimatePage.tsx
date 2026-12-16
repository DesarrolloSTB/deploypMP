import { useEffect, useState } from "react";
import type { EstimateResult, PlanTier } from "@deploypmp/core-data";
import { ErrorState, LoadingState } from "../components/Status";
import { canRetry, errorMessage } from "../lib/errors";
import { estimateCost } from "../lib/api";
import { formatUsd } from "../lib/format";

export function EstimatePage() {
  const [tier, setTier] = useState<PlanTier>("production");
  const [projects, setProjects] = useState(1);
  const [environments, setEnvironments] = useState(1);
  const [estimate, setEstimate] = useState<EstimateResult | null>(null);
  const [estimateError, setEstimateError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setEstimateError(null);

    estimateCost({ tier, projects, environments }, controller.signal)
      .then(setEstimate)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setEstimateError(error);
        }
      });

    return () => controller.abort();
  }, [tier, projects, environments, reloadKey]);

  return (
    <section className="section estimator-section" id="estimador">
      <div className="estimator-copy">
        <span className="eyebrow">03 / ESTIMADOR</span>
        <h2>Un punto de partida para tu presupuesto.</h2>
        <p>
          Compara planes de entrada según cantidad de proyectos y entornos. La
          estimación no sustituye una cotización de cada proveedor.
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
          <span><strong>Proyectos</strong><output>{projects}</output></span>
          <input
            type="range"
            min="1"
            max="20"
            value={projects}
            onChange={(event) => setProjects(Number(event.target.value))}
          />
        </label>
        <label className="range-control">
          <span><strong>Entornos por proyecto</strong><output>{environments}</output></span>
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
        {estimateError !== null && (
          <ErrorState
            title="No se pudo calcular la estimación."
            message={errorMessage(estimateError)}
            onRetry={canRetry(estimateError) ? () => setReloadKey((key) => key + 1) : undefined}
          />
        )}
        {!estimate && estimateError === null && <LoadingState message="Calculando..." />}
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
              {estimate.assumptions.map((assumption) => <p key={assumption}>{assumption}</p>)}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
