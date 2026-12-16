import type { PlatformCategory } from "@deploypmp/core-data";
import { CATEGORIES, EMPTY_FILTERS, MAX_PRICE_OPTIONS, hasActiveFilters, type UrlFilters } from "../lib/filters";
import "./PlatformFilters.css";

interface PlatformFiltersProps {
  /** Current filters; filters.q is the text shown in the search box. */
  filters: UrlFilters;
  /** Called when a category, price or checkbox filter changes, or on "Limpiar filtros". */
  onChange: (next: UrlFilters) => void;
  /** Called on every keystroke in the search box. */
  onSearchChange: (q: string) => void;
  resultCount: number;
  loading: boolean;
}

export function PlatformFilters({
  filters,
  onChange,
  onSearchChange,
  resultCount,
  loading
}: PlatformFiltersProps) {
  const update = (patch: Partial<UrlFilters>) => onChange({ ...filters, ...patch });

  const setCategory = (category: PlatformCategory | undefined) => update({ category });

  return (
    <div className="filters" role="search" aria-label="Filtrar plataformas">
      <label className="search-field">
        <span aria-hidden="true">⌕</span>
        <span className="sr-only">Buscar plataformas</span>
        <input
          type="search"
          placeholder="Buscar por nombre, uso o característica..."
          value={filters.q}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>

      <div className="category-filters" role="group" aria-label="Filtrar por categoría">
        <button
          className={filters.category === undefined ? "filter-chip active" : "filter-chip"}
          onClick={() => setCategory(undefined)}
          type="button"
          aria-pressed={filters.category === undefined}
        >
          Todas
        </button>
        {CATEGORIES.map((item) => (
          <button
            className={filters.category === item ? "filter-chip active" : "filter-chip"}
            key={item}
            onClick={() => setCategory(item)}
            type="button"
            aria-pressed={filters.category === item}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="filter-row">
        <label className="filter-select">
          <span>Precio máximo</span>
          <select
            value={filters.maxMonthlyUsd === undefined ? "" : String(filters.maxMonthlyUsd)}
            onChange={(event) =>
              update({
                maxMonthlyUsd: event.target.value === "" ? undefined : Number(event.target.value)
              })
            }
          >
            <option value="">Cualquiera</option>
            {MAX_PRICE_OPTIONS.map((price) => (
              <option key={price} value={price}>
                Hasta {price} US$ / mes
              </option>
            ))}
          </select>
        </label>

        <label className="filter-check">
          <input
            type="checkbox"
            checked={filters.supportsDocker === true}
            onChange={(event) => update({ supportsDocker: event.target.checked || undefined })}
          />
          Solo con Docker
        </label>

        <label className="filter-check">
          <input
            type="checkbox"
            checked={filters.freeTier === true}
            onChange={(event) => update({ freeTier: event.target.checked || undefined })}
          />
          Con nivel gratis
        </label>

        <button
          type="button"
          className="filter-clear"
          onClick={() => onChange({ ...EMPTY_FILTERS, sort: filters.sort })}
          disabled={!hasActiveFilters(filters)}
        >
          Limpiar filtros
        </button>

        <p className="filter-count" role="status" aria-live="polite">
          {loading ? "Buscando..." : `${resultCount} ${resultCount === 1 ? "plataforma" : "plataformas"}`}
        </p>
      </div>
    </div>
  );
}
