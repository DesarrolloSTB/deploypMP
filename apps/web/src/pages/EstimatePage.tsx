import { useEffect, useState } from "react";
import type { CostEstimate, Platform } from "@deploypmp/core-data";
import { CompareResults } from "../components/CompareResults";
import { EstimateBreakdown } from "../components/EstimateBreakdown";
import { EstimateForm } from "../components/EstimateForm";
import { ErrorState, LoadingState } from "../components/Status";
import { ApiError, estimatePlatformCost, fetchPlatforms } from "../lib/api";
import { canRetry, errorMessage } from "../lib/errors";
import {
  INITIAL_VALUES,
  apiFieldErrors,
  toCostInputs,
  validateEstimate,
  type EstimateMode,
  type EstimateFormErrors,
  type EstimateFormValues
} from "../lib/estimate-form";
import { rankEstimates } from "../lib/rank";

/** Result of the last submit, with the mode it was made in. */
interface EstimateResultState {
  mode: EstimateMode;
  estimates: CostEstimate[];
}

export function EstimatePage() {
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [platformsLoading, setPlatformsLoading] = useState(true);
  const [platformsError, setPlatformsError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [values, setValues] = useState<EstimateFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<EstimateFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<EstimateResultState | null>(null);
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
    if (next.mode !== values.mode) {
      delete cleared.platformId;
      delete cleared.platformIds;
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
      // Compare mode sends one request per platform, in parallel.
      const estimates = await Promise.all(toCostInputs(values).map((input) => estimatePlatformCost(input)));
      setResult({ mode: values.mode, estimates });
    } catch (error) {
      const fieldErrors =
        error instanceof ApiError && error.status === 400 ? apiFieldErrors(error.message, values.mode) : {};
      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
      } else {
        setSubmitError(error);
      }
      setResult(null);
    } finally {
      setSubmitting(false);
    }
  };

  const single = result?.mode === "single" ? result.estimates[0] : undefined;
  const ranked = result?.mode === "compare" ? rankEstimates(result.estimates, platforms) : [];
  const title = single
    ? (platforms.find((platform) => platform.slug === single.platformId)?.name ?? single.platformId)
    : ranked.length > 0
      ? `Comparativa de ${ranked.length} plataformas`
      : "Tu estimación";

  return (
    <section className="section estimator-section" id="estimador">
      <div className="estimator-copy">
        <span className="eyebrow">03 / ESTIMADOR</span>
        <h1>Un punto de partida para tu presupuesto.</h1>
        <p>
          Elige una plataforma, o compara varias, y describe tu uso mensual. La
          estimación no sustituye una cotización de cada proveedor.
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
            <h2 className="estimate-panel-title">{title}</h2>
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
        {!submitting && submitError === null && !result && (
          <p className="estimate-empty">
            Completa el formulario y pulsa "Calcular estimación" para ver el costo mensual.
          </p>
        )}
        {!submitting && single && <EstimateBreakdown estimate={single} />}
        {!submitting && ranked.length > 0 && <CompareResults ranked={ranked} />}
      </div>
    </section>
  );
}
