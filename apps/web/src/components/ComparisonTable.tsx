import { Link } from "react-router-dom";
import type { Platform } from "@deploypmp/core-data";
import { formatUsd } from "../lib/format";
import { CategoryBadge } from "./CategoryBadge";
import "./ComparisonTable.css";

export const EMPTY_TABLE_MESSAGE = "No hay plataformas que coincidan con tus filtros.";

interface ComparisonTableProps {
  platforms: Platform[];
  caption?: string;
}

function YesNo({ value }: { value: boolean }) {
  return (
    <span className={value ? "yes-no yes" : "yes-no no"}>
      {value ? "Sí" : "No"}
    </span>
  );
}

export function ComparisonTable({
  platforms,
  caption = "Comparativa de plataformas de despliegue"
}: ComparisonTableProps) {
  if (platforms.length === 0) {
    return <p className="notice comparison-empty">{EMPTY_TABLE_MESSAGE}</p>;
  }

  return (
    <div className="table-scroll" role="region" aria-label={caption} tabIndex={0}>
      <table className="comparison-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Plataforma</th>
            <th scope="col">Categoría</th>
            <th scope="col">Nivel gratis</th>
            <th scope="col">Precio base*</th>
            <th scope="col">Docker</th>
            <th scope="col">Ideal para</th>
          </tr>
        </thead>
        <tbody>
          {platforms.map((platform) => (
            <tr key={platform.slug}>
              <th scope="row">
                <Link className="row-link" to={`/platforms/${platform.slug}`}>
                  {platform.name}
                </Link>
              </th>
              <td><CategoryBadge category={platform.category} /></td>
              <td><YesNo value={platform.features.freeTier} /></td>
              <td className="table-price">
                {formatUsd(platform.pricing.productionMonthlyUsd)} / mes
              </td>
              <td><YesNo value={platform.features.docker} /></td>
              <td className="best-for">{platform.bestFor}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
