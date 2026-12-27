import type { Metadata } from "next";
import Link from "next/link";
import {
  CATEGORIES,
  compactExcerpt,
  formatDateVi,
  getThreadKind,
} from "@/lib/taxonomy";
import { searchArticles } from "@/data/articles";
import { searchStarterThreads } from "@/data/starterThreads";
import { CategoryBadge } from "@/components/CategoryBadge";

export const metadata: Metadata = {
  title: "Tìm kiếm",
  description:
    "Tìm kiếm bài viết kỹ thuật, thảo luận mẫu và câu hỏi cộng đồng trên TechBlog — hungsysadmin.",
};

const SUGGESTED_QUERIES = ["nginx", "wireguard", "systemd", "ssrf", "cache", "hydration"];

export default async function FindPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const query = await searchParams;
  const q = query.q ? query.q.trim() : "";
  const category = query.category ? query.category.trim().toLowerCase() : "";

  const matchingArticles = searchArticles(q, category || undefined);
  const matchingStarters = searchStarterThreads(q, category || undefined);
  const totalResults = matchingArticles.length + matchingStarters.length;

  return (
    <div className="container">
      <header className="page-header">
        <nav className="breadcrumb" aria-label="Điều hướng">
          <Link href="/">Trang chủ</Link>
          <span>/</span>
          <span>Tìm kiếm</span>
        </nav>
        <h1 className="page-title">Tìm kiếm toàn trang</h1>
        <p className="page-subtitle">
          Tra cứu nhanh bài viết Blog, thảo luận mẫu và luồng hỏi đáp cộng đồng theo từ khóa hoặc trụ cột.
        </p>
      </header>

      <div className="card-panel" style={{ marginBottom: "1.5rem" }}>
        <form method="get" action="/find" className="search-bar">
          <input
            type="search"
            name="q"
            className="input"
            defaultValue={q}
            placeholder="Nhập từ khóa: nginx, csp, wireguard, docker, ssr..."
            aria-label="Từ khóa tìm kiếm"
          />
          <select
            name="category"
            className="select"
            defaultValue={category}
            aria-label="Chọn trụ cột"
          >
            <option value="">Tất cả trụ cột</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn-primary">
            Tìm kiếm
          </button>
        </form>

        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.85rem" }}>
          <span className="muted mono" style={{ fontSize: "0.78rem" }}>
            Gợi ý:
          </span>
          {SUGGESTED_QUERIES.map((term) => (
            <Link key={term} href={`/find?q=${encodeURIComponent(term)}`} className="tag-chip mono">
              {term}
            </Link>
          ))}
        </div>
      </div>

      <p className="muted mono" style={{ fontSize: "0.85rem", marginBottom: "1.5rem" }}>
        Tìm thấy <strong>{totalResults}</strong> kết quả
        {q ? ` cho “${q}”` : ""}
        {category ? ` trong trụ cột ${category}` : ""} ({matchingArticles.length} bài viết ·{" "}
        {matchingStarters.length} thảo luận)
      </p>

      {totalResults === 0 ? (
        <div className="empty-state">
          <h3>Không có kết quả khớp với truy vấn</h3>
          <p className="muted">
            Thử dùng từ khóa ngắn hơn, chọn “Tất cả trụ cột” hoặc đặt câu hỏi trực tiếp trên diễn đàn.
          </p>
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center", flexWrap: "wrap", marginTop: "1rem" }}>
            <Link href="/find" className="btn btn-secondary btn-sm">
              Đặt lại tìm kiếm
            </Link>
            <Link href="/forum/new" className="btn btn-primary btn-sm">
              Đặt câu hỏi mới
            </Link>
          </div>
        </div>
      ) : (
        <>
          {matchingArticles.length > 0 ? (
            <section style={{ marginBottom: "2.5rem" }}>
              <div className="section-header">
                <h2 className="section-title">Bài viết Blog ({matchingArticles.length})</h2>
              </div>
              <div className="grid-2">
                {matchingArticles.map((article) => (
                  <Link
                    key={article.slug}
                    href={`/blog/${article.slug}`}
                    className={article.featured ? "article-card article-card-featured" : "article-card"}
                  >
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center", marginBottom: "0.6rem" }}>
                      <CategoryBadge slug={article.category} />
                      <span className="badge badge-format">{article.format}</span>
                    </div>
                    <h3 style={{ margin: "0 0 0.45rem", fontSize: "1.08rem", lineHeight: 1.35 }}>
                      {article.title}
                    </h3>
                    <p className="muted" style={{ margin: "0 0 0.8rem", fontSize: "0.9rem", lineHeight: 1.55 }}>
                      {compactExcerpt(article.excerpt, 150)}
                    </p>
                    <div className="thread-meta">
                      <span>{article.author}</span>
                      <span>{formatDateVi(article.publishedAt)}</span>
                      <span className="mono">{article.readMinutes} phút đọc</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {matchingStarters.length > 0 ? (
            <section>
              <div className="section-header">
                <h2 className="section-title">Thảo luận diễn đàn ({matchingStarters.length})</h2>
              </div>
              <div style={{ display: "grid", gap: "0.75rem" }}>
                {matchingStarters.map((item) => {
                  const kindMeta = getThreadKind(item.kind);
                  return (
                    <Link key={item.slug} href={`/forum/${item.slug}`} className="thread-row">
                      <div className="thread-votes">
                        <strong className="mono">{item.voteCount}</strong>
                        <span className="muted">bình chọn</span>
                      </div>
                      <div className="thread-content">
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", alignItems: "center", marginBottom: "0.4rem" }}>
                          <CategoryBadge slug={item.category} />
                          <span className={item.status === "solved" ? "badge badge-solved" : "badge badge-open"}>
                            {item.status === "solved" ? "Đã giải quyết" : "Đang mở"}
                          </span>
                          <span className="badge badge-format">{kindMeta ? kindMeta.label : "Hỏi đáp"}</span>
                        </div>
                        <h3 className="thread-title">{item.title}</h3>
                        <p className="thread-excerpt">{compactExcerpt(item.body, 150)}</p>
                        <div className="thread-meta">
                          <span className="mono">{item.authorName}</span>
                          <span>{formatDateVi(item.createdAt)}</span>
                          <span className="mono">{item.replies.length} phản hồi</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
