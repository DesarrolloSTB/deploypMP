import { Link } from "react-router-dom";
import type { Platform } from "@deploypmp/core-data";
import { FEATURE_LABELS } from "../lib/features";
import { formatUsd } from "../lib/format";
import { ariaSort, nextSort, sortPlatforms, type SortKey, type SortState } from "../lib/sort";
import { CategoryBadge } from "./CategoryBadge";
import "./ComparisonTable.css";

export const EMPTY_TABLE_MESSAGE = "No hay plataformas que coincidan con tus filtros.";

interface ComparisonTableProps {
  platforms: Platform[];
  caption?: string;
  /** Optional platform slug whose row should be visually highlighted. */
  highlight?: string;
  /** Current sort. Without it the rows keep the order they arrive in. */
  sort?: SortState;
  /** When given, the "Plataforma" and "Precio base" headers become sort buttons. */
  onSortChange?: (sort: SortState) => void;
}

function YesNo({ value }: { value: boolean }) {
  return (
    <span className={value ? "yes-no yes" : "yes-no no"}>
      {value ? "Sí" : "No"}
    </span>
  );
}

const SORT_ICON = { ascending: "\u2191", descending: "\u2193", none: "\u2195" } as const;

export function ComparisonTable({
  platforms,
  caption = "Comparativa de plataformas de despliegue",
  highlight,
  sort,
  onSortChange
}: ComparisonTableProps) {
  if (platforms.length === 0) {
    return <p className="notice comparison-empty">{EMPTY_TABLE_MESSAGE}</p>;
  }

  const rows = sortPlatforms(platforms, sort);

  const sortableHeader = (key: SortKey, label: string) => {
    const state = ariaSort(sort, key);
    if (!onSortChange) return <th scope="col">{label}</th>;
    return (
      <th scope="col" aria-sort={state}>
        <button
          type="button"
          className={state === "none" ? "sort-button" : "sort-button active"}
          onClick={() => onSortChange(nextSort(sort, key))}
        >
          {label}
          <span className="sort-icon" aria-hidden="true">{SORT_ICON[state]}</span>
        </button>
      </th>
    );
  };

  return (
    <div className="table-scroll" role="region" aria-label={caption} tabIndex={0}>
      <table className="comparison-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {sortableHeader("name", "Plataforma")}
            <th scope="col">Categoría</th>
            {FEATURE_LABELS.map(([key, label]) => (
              <th scope="col" key={key}>{label}</th>
            ))}
            {sortableHeader("price", "Precio base*")}
          </tr>
        </thead>
        <tbody>
          {rows.map((platform) => {
            const isHighlighted = highlight === platform.slug;
            return (
              <tr
                key={platform.slug}
                className={isHighlighted ? "comparison-row-highlight" : undefined}
                aria-current={isHighlighted ? "true" : undefined}
              >
                <th scope="row">
                  <Link className="row-link" to={`/platforms/${platform.slug}`}>
                    {platform.name}
                  </Link>
                </th>
                <td><CategoryBadge category={platform.category} /></td>
                {FEATURE_LABELS.map(([key]) => (
                  <td key={key}><YesNo value={platform.features[key]} /></td>
                ))}
                <td className="table-price">
                  {formatUsd(platform.pricing.productionMonthlyUsd)} / mes
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
