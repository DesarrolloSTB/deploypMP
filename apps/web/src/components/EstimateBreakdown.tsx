import type { CostEstimate } from "@deploypmp/core-data";
import { ENVIRONMENT_LABELS } from "../lib/estimate-form";
import { formatUsd } from "../lib/format";
import "./EstimateResults.css";

/** Monthly total and per-environment breakdown of one platform (DEP-74). */
export function EstimateBreakdown({ estimate }: { estimate: CostEstimate }) {
  const usd = (value: number) => formatUsd(value, 2);

  return (
    <>
      <div className="estimate-total">
        <span>Total mensual</span>
        <strong>{usd(estimate.monthlyTotal)}</strong>
      </div>

      <div className="breakdown-wrap">
        <table className="breakdown-table">
          <caption className="sr-only">Desglose del costo mensual por entorno, en dólares</caption>
          <thead>
            <tr>
              <th scope="col">Entorno</th>
              <th scope="col">Instancias</th>
              <th scope="col">Ancho de banda</th>
              <th scope="col">Build</th>
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {estimate.breakdown.map((row) => (
              <tr key={row.environment}>
                <th scope="row">{ENVIRONMENT_LABELS[row.environment]}</th>
                <td data-label="Instancias">{usd(row.instancesUsd)}</td>
                <td data-label="Ancho de banda">{usd(row.bandwidthUsd)}</td>
                <td data-label="Build">{usd(row.buildUsd)}</td>
                <td data-label="Total" className="breakdown-total">
                  {usd(row.totalUsd)}
                </td>
              </tr>
            ))}
          </tbody>
          {estimate.planUsd > 0 && (
            <tfoot>
              <tr>
                <th scope="row" colSpan={4}>
                  Plan base (una vez al mes)
                </th>
                <td data-label="Plan base" className="breakdown-total">
                  {usd(estimate.planUsd)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </>
  );
}
