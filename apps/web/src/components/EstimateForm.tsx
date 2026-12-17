import { useRef, type FormEvent } from "react";
import type { Environment, Platform } from "@deploypmp/core-data";
import {
  COMPARE_LIMITS,
  ENVIRONMENT_LABELS,
  LIMITS,
  MODE_LABELS,
  type EstimateField,
  type EstimateMode,
  type EstimateFormErrors,
  type EstimateFormValues
} from "../lib/estimate-form";
import "./EstimateForm.css";

interface EstimateFormProps {
  platforms: Platform[];
  values: EstimateFormValues;
  errors: EstimateFormErrors;
  submitting: boolean;
  onChange: (values: EstimateFormValues) => void;
  onSubmit: () => void;
}

const FIELD_ORDER: EstimateField[] = ["platformId", "platformIds", "instances", "bandwidthGb", "buildMinutes", "environments"];
const errorId = (field: EstimateField) => `estimate-${field}-error`;

function FieldError({ field, errors }: { field: EstimateField; errors: EstimateFormErrors }) {
  const message = errors[field];
  if (!message) return null;
  return (
    <p className="field-error" id={errorId(field)}>
      {message}
    </p>
  );
}

export function EstimateForm({ platforms, values, errors, submitting, onChange, onSubmit }: EstimateFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

  const set = <K extends EstimateField>(field: K, value: EstimateFormValues[K]) =>
    onChange({ ...values, [field]: value });

  const toggleEnvironment = (environment: Environment, checked: boolean) => {
    const next = checked
      ? [...values.environments, environment]
      : values.environments.filter((item) => item !== environment);
    // Keep the QA, PROD order whatever the click order.
    set("environments", (["qa", "prod"] as Environment[]).filter((item) => next.includes(item)));
  };

  const togglePlatform = (slug: string, checked: boolean) => {
    const next = checked ? [...values.platformIds, slug] : values.platformIds.filter((item) => item !== slug);
    // Keep the same order as the platform list.
    set("platformIds", platforms.map((platform) => platform.slug).filter((item) => next.includes(item)));
  };

  const compareFull = values.platformIds.length >= COMPARE_LIMITS.max;

  const a11y = (field: EstimateField) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? errorId(field) : undefined
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
    // After React shows the errors, move focus to the first invalid field.
    window.setTimeout(() => {
      const first = FIELD_ORDER.find((field) => formRef.current?.querySelector(`[data-field="${field}"][aria-invalid="true"]`));
      if (first) formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
    }, 0);
  };

  return (
    <form ref={formRef} className="estimate-form" noValidate onSubmit={handleSubmit}>
      <fieldset className="form-field mode-fieldset">
        <legend>Modo</legend>
        <div className="mode-switch">
          {(Object.keys(MODE_LABELS) as EstimateMode[]).map((mode) => (
            <label key={mode} className={`mode-option${values.mode === mode ? " selected" : ""}`}>
              <input
                type="radio"
                name="estimate-mode"
                value={mode}
                checked={values.mode === mode}
                onChange={() => set("mode", mode)}
              />
              {MODE_LABELS[mode]}
            </label>
          ))}
        </div>
      </fieldset>

      {values.mode === "single" ? (
        <div className="form-field">
          <label htmlFor="estimate-platform">Plataforma</label>
          <select
            id="estimate-platform"
            data-field="platformId"
            value={values.platformId}
            onChange={(event) => set("platformId", event.target.value)}
            required
            {...a11y("platformId")}
          >
            <option value="">Elige una plataforma</option>
            {platforms.map((platform) => (
              <option key={platform.slug} value={platform.slug}>
                {platform.name}
              </option>
            ))}
          </select>
          <FieldError field="platformId" errors={errors} />
        </div>
      ) : (
        <fieldset className="form-field compare-fieldset" {...a11y("platformIds")}>
          <legend>Plataformas a comparar</legend>
          <p className="field-hint" id="estimate-compare-count">
            {values.platformIds.length} de {COMPARE_LIMITS.max} seleccionadas (mínimo {COMPARE_LIMITS.min}).
          </p>
          <div className="compare-options">
            {platforms.map((platform, index) => {
              const checked = values.platformIds.includes(platform.slug);
              return (
                <label key={platform.slug} className="compare-option">
                  <input
                    type="checkbox"
                    data-field={index === 0 ? "platformIds" : undefined}
                    checked={checked}
                    disabled={!checked && compareFull}
                    onChange={(event) => togglePlatform(platform.slug, event.target.checked)}
                    aria-invalid={errors.platformIds ? true : undefined}
                  />
                  {platform.name}
                </label>
              );
            })}
          </div>
          <FieldError field="platformIds" errors={errors} />
        </fieldset>
      )}

      <div className="form-field">
        <label htmlFor="estimate-instances">Instancias</label>
        <input
          id="estimate-instances"
          data-field="instances"
          type="number"
          inputMode="numeric"
          min={LIMITS.instances.min}
          max={LIMITS.instances.max}
          step={1}
          value={values.instances}
          onChange={(event) => set("instances", event.target.value)}
          required
          {...a11y("instances")}
        />
        <p className="field-hint">Entre {LIMITS.instances.min} y {LIMITS.instances.max} por entorno.</p>
        <FieldError field="instances" errors={errors} />
      </div>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="estimate-bandwidth">Ancho de banda (GB / mes)</label>
          <input
            id="estimate-bandwidth"
            data-field="bandwidthGb"
            type="number"
            inputMode="decimal"
            min={LIMITS.bandwidthGb.min}
            max={LIMITS.bandwidthGb.max}
            value={values.bandwidthGb}
            onChange={(event) => set("bandwidthGb", event.target.value)}
            required
            {...a11y("bandwidthGb")}
          />
          <FieldError field="bandwidthGb" errors={errors} />
        </div>

        <div className="form-field">
          <label htmlFor="estimate-build">Minutos de build / mes</label>
          <input
            id="estimate-build"
            data-field="buildMinutes"
            type="number"
            inputMode="decimal"
            min={LIMITS.buildMinutes.min}
            max={LIMITS.buildMinutes.max}
            value={values.buildMinutes}
            onChange={(event) => set("buildMinutes", event.target.value)}
            required
            {...a11y("buildMinutes")}
          />
          <FieldError field="buildMinutes" errors={errors} />
        </div>
      </div>

      <fieldset className="form-field env-fieldset" {...a11y("environments")}>
        <legend>Entornos</legend>
        <div className="env-options">
          {(Object.keys(ENVIRONMENT_LABELS) as Environment[]).map((environment, index) => (
            <label key={environment} className="env-option">
              <input
                type="checkbox"
                data-field={index === 0 ? "environments" : undefined}
                checked={values.environments.includes(environment)}
                onChange={(event) => toggleEnvironment(environment, event.target.checked)}
                aria-invalid={errors.environments ? true : undefined}
              />
              {ENVIRONMENT_LABELS[environment]}
            </label>
          ))}
        </div>
        <FieldError field="environments" errors={errors} />
      </fieldset>

      <button type="submit" className="button button-primary estimate-submit" disabled={submitting}>
        {submitting ? "Calculando..." : values.mode === "compare" ? "Comparar costos" : "Calcular estimación"}
      </button>
    </form>
  );
}
