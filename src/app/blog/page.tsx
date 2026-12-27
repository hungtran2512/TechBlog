import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES, formatDateVi, getCategory } from "@/lib/taxonomy";
import { ARTICLES, getAllTags } from "@/data/articles";
import { CategoryBadge } from "@/components/CategoryBadge";

export const metadata: Metadata = {
  title: "Blog kỹ thuật",
  description:
    "Tuyển tập bài viết chuyên sâu về Bảo mật, Hạ tầng, Mạng, Website và Frameworks bởi hungsysadmin.",
};

function buildBlogHref(category?: string, tag?: string): string {
  const parts: string[] = [];
  if (category) parts.push(`category=${encodeURIComponent(category)}`);
  if (tag) parts.push(`tag=${encodeURIComponent(tag)}`);
  return parts.length > 0 ? `/blog?${parts.join("&")}` : "/blog";
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; tag?: string }>;
}) {
  const query = await searchParams;
  const activeCategory = query.category ? query.category.trim().toLowerCase() : "";
  const activeTag = query.tag ? query.tag.trim().toLowerCase() : "";
  const matchedCategory = activeCategory ? getCategory(activeCategory) : undefined;

  const filtered = ARTICLES.filter((article) => {
    if (activeCategory && article.category !== activeCategory) return false;
    if (activeTag && !article.tags.some((t) => t.toLowerCase() === activeTag)) return false;
    return true;
  });

  const tags = getAllTags().slice(0, 16);

  return (
    <div className="container">
      <header className="page-header">
        <nav className="breadcrumb" aria-label="Điều hướng">
          <Link href="/">Trang chủ</Link>
          <span>/</span>
          <span>Blog</span>
        </nav>
        <h1 className="page-title">Blog kỹ thuật chuyên sâu</h1>
        <p className="page-subtitle">
          {matchedCategory
            ? `${matchedCategory.name}: ${matchedCategory.description}`
            : activeTag
              ? `Các bài viết gắn thẻ #${activeTag}.`
              : "Playbook, writeup và benchmark thực tế từ môi trường production."}
        </p>
      </header>

      <div className="filter-bar" aria-label="Lọc theo trụ cột">
        <Link
          href={buildBlogHref(undefined, activeTag || undefined)}
          className={!activeCategory ? "filter-pill filter-pill-active" : "filter-pill"}
        >
          Tất cả ({ARTICLES.length})
        </Link>
        {CATEGORIES.map((cat) => {
          const count = ARTICLES.filter((a) => a.category === cat.slug).length;
          const isActive = activeCategory === cat.slug;
          return (
            <Link
              key={cat.slug}
              href={buildBlogHref(cat.slug, activeTag || undefined)}
              className={isActive ? "filter-pill filter-pill-active" : "filter-pill"}
            >
              {cat.name} ({count})
            </Link>
          );
        })}
      </div>

      <div className="card-panel" style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "0.65rem" }}>
          <span className="muted mono" style={{ fontSize: "0.82rem" }}>
            Lọc theo thẻ ({filtered.length} kết quả)
          </span>
          {activeCategory || activeTag ? (
            <Link href="/blog" className="btn btn-ghost btn-sm">
              Xóa bộ lọc
            </Link>
          ) : null}
        </div>
        <div className="tag-list">
          {tags.map((item) => {
            const isSelected = activeTag === item.tag;
            return (
              <Link
                key={item.tag}
                href={buildBlogHref(activeCategory || undefined, isSelected ? undefined : item.tag)}
                className={isSelected ? "filter-pill filter-pill-active mono" : "tag-chip mono"}
              >
                #{item.tag} ({item.count})
              </Link>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3>Không tìm thấy bài viết phù hợp</h3>
          <p className="muted">
            Thử bỏ bớt bộ lọc chuyên mục hoặc thẻ để xem toàn bộ kho bài viết kỹ thuật.
          </p>
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center", flexWrap: "wrap", marginTop: "1rem" }}>
            <Link href="/blog" className="btn btn-primary btn-sm">
              Xem tất cả bài viết
            </Link>
            <Link href="/find" className="btn btn-secondary btn-sm">
              Tìm trên toàn trang
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((article) => (
            <Link
              key={article.slug}
              href={`/blog/${article.slug}`}
              className={article.featured ? "article-card article-card-featured" : "article-card"}
            >
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center", marginBottom: "0.65rem" }}>
                <CategoryBadge slug={article.category} />
                <span className="badge badge-format">{article.format}</span>
                {article.featured ? <span className="badge badge-terminal">Nổi bật</span> : null}
              </div>
              <h2 style={{ margin: "0 0 0.5rem", fontSize: "1.18rem", lineHeight: 1.35 }}>
                {article.title}
              </h2>
              <p className="muted" style={{ margin: "0 0 0.85rem", fontSize: "0.92rem", lineHeight: 1.6 }}>
                {article.excerpt}
              </p>
              <div className="tag-list" style={{ marginBottom: "0.85rem" }}>
                {article.tags.map((tag) => (
                  <span key={tag} className="tag-chip mono">
                    #{tag}
                  </span>
                ))}
              </div>
              <div className="thread-meta">
                <span>{article.author}</span>
                <span>{formatDateVi(article.publishedAt)}</span>
                <span className="mono">{article.readMinutes} phút đọc</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
