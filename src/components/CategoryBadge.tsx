import { getCategory, type CategorySlug } from "@/lib/taxonomy";

export function CategoryBadge({ slug }: { slug: CategorySlug }) {
  const category = getCategory(slug);
  if (!category) {
    return <span className="badge badge-infra">{slug}</span>;
  }

  const toneClass =
    category.tone === "terminal" ? "badge-terminal" : "badge-infra";

  return (
    <span className={`badge ${toneClass}`} title={category.description}>
      <span className="mono">{category.promptPrefix}</span>
      <span>{category.name}</span>
    </span>
  );
}
