import { Link } from "react-router-dom";
import type { Platform } from "@deploypmp/core-data";
import { formatUsd } from "../lib/format";
import { CategoryBadge } from "./CategoryBadge";

export function PlatformCard({ platform }: { platform: Platform }) {
  return (
    <article className="platform-card">
      <div className="card-heading">
        <div className="brand-mark" aria-hidden="true">
          {platform.name.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <CategoryBadge category={platform.category} />
          <h3>
            <Link to={`/platforms/${platform.slug}`}>{platform.name}</Link>
          </h3>
        </div>
      </div>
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
  );
}
