import { Link } from "react-router-dom";
import { ENVIRONMENT_LABELS } from "../lib/estimate-form";
import { formatUsd } from "../lib/format";
import type { RankedEstimate } from "../lib/rank";
import "./EstimateResults.css";

/** Ranked list of platforms, cheapest first (DEP-74). */
export function CompareResults({ ranked }: { ranked: RankedEstimate[] }) {
  const usd = (value: number) => formatUsd(value, 2);

  return (
    <ol className="compare-list" aria-label="Plataformas ordenadas de la más barata a la más cara">
      {ranked.map(({ rank, platform, estimate, diffUsd }) => (
        <li key={platform.slug} className={rank === 1 ? "compare-item cheapest" : "compare-item"}>
          <span className="compare-rank" aria-hidden="true">
            {String(rank).padStart(2, "0")}
          </span>
          <div className="compare-main">
            <div className="compare-name">
              <Link to={`/platforms/${platform.slug}`}>{platform.name}</Link>
              {rank === 1 && <span className="compare-tag">Más barata</span>}
            </div>
            <p className="compare-envs">
              {estimate.breakdown
                .map((row) => `${ENVIRONMENT_LABELS[row.environment]} ${usd(row.totalUsd)}`)
                .join(" · ")}
              {estimate.planUsd > 0 && ` · Plan ${usd(estimate.planUsd)}`}
            </p>
          </div>
          <div className="compare-cost">
            <strong>{usd(estimate.monthlyTotal)}</strong>
            <span>{rank === 1 ? "por mes" : `+${usd(diffUsd)}`}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}
