import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  compactExcerpt,
  formatDateVi,
  getCategory,
  getThreadKind,
} from "@/lib/taxonomy";
import { ARTICLES, getArticlesByCategory } from "@/data/articles";
import { STARTER_THREADS } from "@/data/starterThreads";
import { CategoryBadge } from "@/components/CategoryBadge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug: raw } = await params;
  const slug = raw.trim().toLowerCase();
  const cat = getCategory(slug);
  if (cat) {
    return {
      title: `Chủ đề: ${cat.name}`,
      description: cat.description,
    };
  }
  return {
    title: `Thẻ #${slug}`,
    description: `Bài viết và thảo luận liên quan đến #${slug} trên TechBlog — hungsysadmin.`,
  };
}

export default async function TopicDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const rawSlug = slug.trim().toLowerCase();
  const category = getCategory(rawSlug);

  const matchingArticles = category
    ? getArticlesByCategory(category.slug)
    : ARTICLES.filter((a) => a.tags.some((t) => t.toLowerCase() === rawSlug));

  const matchingStarterThreads = category
    ? STARTER_THREADS.filter((t) => t.category === category.slug)
    : STARTER_THREADS.filter((t) => t.tags.some((tag) => tag.toLowerCase() === rawSlug));

  if (!category && matchingArticles.length === 0 && matchingStarterThreads.length === 0) {
    notFound();
  }

  return (
    <div className="container">
      <header className="page-header">
        <nav className="breadcrumb" aria-label="Điều hướng">
          <Link href="/">Trang chủ</Link>
          <span>/</span>
          <Link href="/topics">Chủ đề</Link>
          <span>/</span>
          <span>{category ? category.name : `#${rawSlug}`}</span>
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap", marginBottom: "0.6rem" }}>
          {category ? (
            <CategoryBadge slug={category.slug} />
          ) : (
            <span className="badge badge-terminal mono">#{rawSlug}</span>
          )}
          <span className="badge badge-format mono">
            {matchingArticles.length} bài viết · {matchingStarterThreads.length} thảo luận
          </span>
        </div>

        <h1 className="page-title">
          {category ? category.name : `Chủ đề #${rawSlug}`}
        </h1>
        <p className="page-subtitle">
          {category
            ? category.description
            : `Tổng hợp bài viết chuyên sâu và thảo luận diễn đàn gắn thẻ #${rawSlug}.`}
        </p>
      </header>

      <section style={{ marginBottom: "2.75rem" }}>
        <div className="section-header">
          <h2 className="section-title">Bài viết Blog ({matchingArticles.length})</h2>
          <Link
            href={category ? `/blog?category=${category.slug}` : `/blog?tag=${encodeURIComponent(rawSlug)}`}
            className="btn btn-ghost btn-sm"
          >
            Lọc trong Blog →
          </Link>
        </div>

        {matchingArticles.length === 0 ? (
          <div className="empty-state">
            <p className="muted" style={{ margin: 0 }}>
              Chưa có bài viết blog nào cho {category ? category.name : `#${rawSlug}`}.
            </p>
          </div>
        ) : (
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
                <h3 style={{ margin: "0 0 0.45rem", fontSize: "1.1rem", lineHeight: 1.35 }}>
                  {article.title}
                </h3>
                <p className="muted" style={{ margin: "0 0 0.8rem", fontSize: "0.9rem", lineHeight: 1.55 }}>
                  {compactExcerpt(article.excerpt, 155)}
                </p>
                <div className="thread-meta">
                  <span>{article.author}</span>
                  <span>{formatDateVi(article.publishedAt)}</span>
                  <span className="mono">{article.readMinutes} phút đọc</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="section-header">
          <h2 className="section-title">Thảo luận diễn đàn ({matchingStarterThreads.length})</h2>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <Link href="/forum/new" className="btn btn-primary btn-sm">
              + Đặt câu hỏi
            </Link>
            <Link
              href={category ? `/forum?category=${category.slug}` : "/forum"}
              className="btn btn-ghost btn-sm"
            >
              Vào diễn đàn →
            </Link>
          </div>
        </div>

        {matchingStarterThreads.length === 0 ? (
          <div className="empty-state">
            <p className="muted" style={{ margin: 0 }}>
              Chưa có thảo luận nào cho {category ? category.name : `#${rawSlug}`}.
            </p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "0.75rem" }}>
            {matchingStarterThreads.map((item) => {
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
        )}
      </section>
    </div>
  );
}
