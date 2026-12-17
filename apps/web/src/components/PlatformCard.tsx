import { Link } from "react-router-dom";
import type { Platform } from "@deploypmp/core-data";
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
          <h3>{platform.name}</h3>
        </div>
      </div>
      <p className="card-tagline">{platform.tagline}</p>
      <div className="card-copy">
        <h4>Cuándo elegirla</h4>
        <p>{platform.bestFor}</p>
      </div>
      <Link className="text-link" to={`/platforms/${platform.slug}`}>
        Ver detalles<span className="sr-only"> de {platform.name}</span>
        <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}
