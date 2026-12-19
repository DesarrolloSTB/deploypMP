import { useEffect, useState } from "react";
import type { Platform } from "@deploypmp/core-data";
import { fetchPlatforms } from "../lib/api";
import { errorMessage } from "../lib/errors";
import { ComparisonTable } from "./ComparisonTable";

/** Table with every platform, with the row of the given one highlighted. */
export function PlatformComparison({ slug }: { slug: string }) {
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchPlatforms({}, controller.signal)
      .then(setPlatforms)
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setError(err);
      });
    return () => controller.abort();
  }, []);

  return (
    <section className="comparison-section" aria-labelledby="comparison-title">
      <div className="section section-inner">
        <div className="section-heading">
          <h2 id="comparison-title">Frente a las demás</h2>
        </div>
        {error !== null && <p className="notice">{errorMessage(error)}</p>}
        {platforms.length > 0 && <ComparisonTable platforms={platforms} current={slug} />}
      </div>
    </section>
  );
}
