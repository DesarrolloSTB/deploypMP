import { useEffect, useState } from "react";
import type { CostEstimate, Platform } from "@deploypmp/core-data";
import { EstimateForm } from "../components/EstimateForm";
import { ErrorState, LoadingState } from "../components/Status";
import { ApiError, estimatePlatformCost, fetchPlatforms } from "../lib/api";
import { canRetry, errorMessage } from "../lib/errors";
import {
  ENVIRONMENT_LABELS,
  INITIAL_VALUES,
  apiFieldErrors,
  toCostInput,
  validateEstimate,
  type EstimateFormErrors,
  type EstimateFormValues
} from "../lib/estimate-form";
import { formatUsd } from "../lib/format";

export function EstimatePage() {
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [platformsLoading, setPlatformsLoading] = useState(true);
  const [platformsError, setPlatformsError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [values, setValues] = useState<EstimateFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<EstimateFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [estimate, setEstimate] = useState<CostEstimate | null>(null);
  const [submitError, setSubmitError] = useState<unknown>(null);

  // Platforms for the select.
  useEffect(() => {
    const controller = new AbortController();
    setPlatformsLoading(true);
    setPlatformsError(null);
    fetchPlatforms({}, controller.signal)
      .then(setPlatforms)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setPlatformsError(error);
      })
      .finally(() => {
        if (!controller.signal.aborted) setPlatformsLoading(false);
      });
    return () => controller.abort();
  }, [reloadKey]);

  const handleChange = (next: EstimateFormValues) => {
    // Clear the error of a field as soon as the user edits it.
    const cleared = { ...errors };
    for (const key of Object.keys(next) as (keyof EstimateFormValues)[]) {
      if (next[key] !== values[key]) delete cleared[key];
    }
    setErrors(cleared);
    setValues(next);
  };

  const handleSubmit = async () => {
    const clientErrors = validateEstimate(values);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      setEstimate(await estimatePlatformCost(toCostInput(values)));
    } catch (error) {
      const fieldErrors = error instanceof ApiError && error.status === 400 ? apiFieldErrors(error.message) : {};
      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
      } else {
        setSubmitError(error);
      }
      setEstimate(null);
    } finally {
      setSubmitting(false);
    }
  };

  const selected = platforms.find((platform) => platform.slug === estimate?.platformId);

  return (
    <section className="section estimator-section" id="estimador">
      <div className="estimator-copy">
        <span className="eyebrow">03 / ESTIMADOR</span>
        <h1>Un punto de partida para tu presupuesto.</h1>
        <p>
          Elige una plataforma y describe tu uso mensual. La estimación no sustituye
          una cotización de cada proveedor.
        </p>

        {platformsLoading && <LoadingState message="Cargando plataformas..." />}
        {!platformsLoading && platformsError !== null && (
          <ErrorState
            title="No se pudieron cargar las plataformas."
            message={errorMessage(platformsError)}
            onRetry={canRetry(platformsError) ? () => setReloadKey((key) => key + 1) : undefined}
          />
        )}
        {!platformsLoading && platformsError === null && (
          <EstimateForm
            platforms={platforms}
            values={values}
            errors={errors}
            submitting={submitting}
            onChange={handleChange}
            onSubmit={handleSubmit}
          />
        )}
      </div>

      <div className="estimate-panel" aria-live="polite">
        <div className="estimate-panel-heading">
          <div>
            <span className="eyebrow">ESTIMACIÓN MENSUAL</span>
            <h2 className="estimate-panel-title">{selected ? selected.name : "Tu estimación"}</h2>
          </div>
          <span className="estimate-badge">USD</span>
        </div>

        {submitError !== null && (
          <ErrorState
            title="No se pudo calcular la estimación."
            message={errorMessage(submitError)}
            onRetry={canRetry(submitError) ? handleSubmit : undefined}
          />
        )}
        {submitting && <LoadingState message="Calculando..." />}
        {!submitting && submitError === null && !estimate && (
          <p className="estimate-empty">
            Completa el formulario y pulsa "Calcular estimación" para ver el costo mensual.
          </p>
        )}
        {!submitting && estimate && (
          <>
            <div className="estimate-total">
              <span>Total mensual</span>
              <strong>{formatUsd(estimate.monthlyTotal, 2)}</strong>
            </div>
            <ul className="estimate-list">
              {estimate.planUsd > 0 && (
                <li>
                  <span className="estimate-name">Plan base</span>
                  <span className="estimate-value">{formatUsd(estimate.planUsd, 2)}</span>
                </li>
              )}
              {estimate.breakdown.map((row) => (
                <li key={row.environment}>
                  <span className="estimate-name">{ENVIRONMENT_LABELS[row.environment]}</span>
                  <span className="estimate-value">{formatUsd(row.totalUsd, 2)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
