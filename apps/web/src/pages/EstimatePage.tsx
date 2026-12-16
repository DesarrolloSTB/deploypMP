import { useEffect, useState } from "react";
import type { EstimateResult, PlanTier } from "@repo/core-data";
import { getData } from "../lib/api";
import { formatUsd } from "../lib/format";

export function EstimatePage() {
  const [tier, setTier] = useState<PlanTier>("production");
  const [projects, setProjects] = useState(1);
  const [environments, setEnvironments] = useState(1);
  const [estimate, setEstimate] = useState<EstimateResult | null>(null);
  const [estimateError, setEstimateError] = useState("");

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
        {estimateError && <p className="inline-error" role="alert">{estimateError}</p>}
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
              {estimate.assumptions.map((assumption) => <p key={assumption}>{assumption}</p>)}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
