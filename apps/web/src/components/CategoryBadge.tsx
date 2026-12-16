import type { PlatformCategory } from "@deploypmp/core-data";
import "./CategoryBadge.css";

const CATEGORY_CLASS: Record<PlatformCategory, string> = {
  Frontend: "badge badge--frontend",
  PaaS: "badge badge--paas",
  Cloud: "badge badge--cloud",
  "Backend as a Service": "badge badge--baas"
};

export function CategoryBadge({ category }: { category: PlatformCategory }) {
  return <span className={CATEGORY_CLASS[category]}>{category}</span>;
}
