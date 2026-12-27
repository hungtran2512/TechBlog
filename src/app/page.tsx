import type { Metadata } from "next";
import Link from "next/link";
import {
  CATEGORIES,
  compactExcerpt,
  formatDateVi,
  getThreadKind,
} from "@/lib/taxonomy";
import { ARTICLES, getAllTags } from "@/data/articles";
import { STARTER_THREADS } from "@/data/starterThreads";
import { CategoryBadge } from "@/components/CategoryBadge";

export const metadata: Metadata = {
  title: "Trang chủ",
  description:
    "TechBlog — hungsysadmin: Blog & Diễn đàn công nghệ về Bảo mật, Hạ tầng, Mạng, Website và Frameworks.",
};

export default function HomePage() {
  const featuredArticle = ARTICLES.find((a) => a.featured) ?? ARTICLES[0];
  const featuredSlug = featuredArticle ? featuredArticle.slug : "";
  const latestArticles = ARTICLES.filter((a) => a.slug !== featuredSlug).slice(0, 4);
  const popularTags = getAllTags().slice(0, 14);
  const totalThreads = STARTER_THREADS.length;

  const starterFeed = STARTER_THREADS.slice(0, 6).map((t) => {
    const kindMeta = getThreadKind(t.kind);
    return {
      key: `st-${t.slug}`,
      href: `/forum/${t.slug}`,
      title: t.title,
      excerpt: compactExcerpt(t.body, 140),
      category: t.category,
      kindLabel: kindMeta ? kindMeta.label : "Hỏi đáp",
      status: t.status,
      voteCount: t.voteCount,
      replyCount: t.replies.length,
      authorName: t.authorName,
      createdAt: t.createdAt ?? null,
    };
  });

  return (
    <div className="container">
      <section className="hero">
        <div className="hero-terminal" style={{ marginBottom: "1.5rem" }}>
          <div className="terminal-body">
            <p className="terminal-prompt mono">
              hungsysadmin@prod:~$ uname -a &amp;&amp; status --pillars
            </p>
            <p className="muted mono" style={{ fontSize: "0.85rem", margin: "0.35rem 0 0.85rem" }}>
              Linux techblog-edge 6.8-hardened x86_64 · Zero-Trust · Self-Hosted Ready
            </p>
            <div className="tag-list">
              {CATEGORIES.map((cat) => (
                <Link key={cat.slug} href={`/topics/${cat.slug}`} className="tag-chip mono">
                  {cat.promptPrefix}
                  {cat.shortLabel.toLowerCase()}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <h1 className="hero-title">
          Blog &amp; Diễn đàn kỹ thuật hệ thống bởi <span className="mono">hungsysadmin</span>
        </h1>
        <p className="hero-subtitle">
          Ghi chép thực chiến từ production về Bảo mật, Hạ tầng, Mạng, Website và Frameworks —
          kèm cộng đồng hỏi đáp trực tiếp, minh bạch mã nguồn và cấu hình.
        </p>

        <div className="hero-actions">
          <Link href="/blog" className="btn btn-primary">
            Khám phá Blog
          </Link>
          <Link href="/forum" className="btn btn-secondary">
            Vào Diễn đàn
          </Link>
          <Link href="/forum/new" className="btn btn-ghost">
            Đặt câu hỏi
          </Link>
        </div>

        <div className="hero-stats">
          <div className="stat-card">
            <strong className="stat-value mono">{ARTICLES.length}</strong>
            <span className="stat-label">Bài viết chuyên sâu</span>
          </div>
          <div className="stat-card">
            <strong className="stat-value mono">{totalThreads}</strong>
            <span className="stat-label">Thảo luận kỹ thuật</span>
          </div>
          <div className="stat-card">
            <strong className="stat-value mono">{CATEGORIES.length}</strong>
            <span className="stat-label">Trụ cột công nghệ</span>
          </div>
        </div>
      </section>

      <section style={{ marginTop: "3rem" }}>
        <div className="section-header">
          <h2 className="section-title">5 trụ cột công nghệ</h2>
          <Link href="/topics" className="btn btn-ghost btn-sm">
            Xem tất cả chủ đề →
          </Link>
        </div>
        <div className="pillar-grid">
          {CATEGORIES.map((cat) => {
            const articlesCount = ARTICLES.filter((a) => a.category === cat.slug).length;
            const threadsCount = STARTER_THREADS.filter((t) => t.category === cat.slug).length;
            return (
              <Link key={cat.slug} href={`/topics/${cat.slug}`} className="pillar-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                  <CategoryBadge slug={cat.slug} />
                  <span className="mono muted" style={{ fontSize: "0.78rem", whiteSpace: "nowrap" }}>
                    {articlesCount} bài · {threadsCount} luồng
                  </span>
                </div>
                <h3 style={{ margin: "0.85rem 0 0.35rem", fontSize: "1.05rem" }}>{cat.name}</h3>
                <p className="muted" style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.55 }}>
                  {cat.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section style={{ marginTop: "3.25rem" }}>
        <div className="section-header">
          <h2 className="section-title">Bài viết chuyên sâu nổi bật</h2>
          <Link href="/blog" className="btn btn-ghost btn-sm">
            Toàn bộ bài viết →
          </Link>
        </div>

        {featuredArticle ? (
          <Link href={`/blog/${featuredArticle.slug}`} className="article-card article-card-featured">
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", marginBottom: "0.75rem" }}>
              <CategoryBadge slug={featuredArticle.category} />
              <span className="badge badge-format">{featuredArticle.format}</span>
              <span className="badge badge-terminal">Nổi bật</span>
              <span className="muted mono" style={{ fontSize: "0.8rem" }}>
                {featuredArticle.readMinutes} phút đọc · {formatDateVi(featuredArticle.publishedAt)}
              </span>
            </div>
            <h3 style={{ margin: "0 0 0.55rem", fontSize: "1.4rem", lineHeight: 1.3 }}>
              {featuredArticle.title}
            </h3>
            <p className="muted" style={{ margin: "0 0 0.9rem", lineHeight: 1.65 }}>
              {featuredArticle.excerpt}
            </p>
            <div className="tag-list">
              {featuredArticle.tags.map((tag) => (
                <span key={tag} className="tag-chip mono">
                  #{tag}
                </span>
              ))}
            </div>
          </Link>
        ) : null}

        <div className="grid-2" style={{ marginTop: "1rem" }}>
          {latestArticles.map((article) => (
            <Link key={article.slug} href={`/blog/${article.slug}`} className="article-card">
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center", marginBottom: "0.6rem" }}>
                <CategoryBadge slug={article.category} />
                <span className="badge badge-format">{article.format}</span>
                <span className="muted mono" style={{ fontSize: "0.78rem" }}>
                  {article.readMinutes} phút đọc
                </span>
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
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section style={{ marginTop: "3.25rem" }}>
        <div className="section-header">
          <h2 className="section-title">Thảo luận diễn đàn sôi nổi</h2>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <Link href="/forum/new" className="btn btn-primary btn-sm">
              + Tạo thảo luận
            </Link>
            <Link href="/forum" className="btn btn-ghost btn-sm">
              Xem tất cả →
            </Link>
          </div>
        </div>

        <div style={{ display: "grid", gap: "0.75rem" }}>
          {starterFeed.map((item) => (
            <Link key={item.key} href={item.href} className="thread-row">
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
                  <span className="badge badge-format">{item.kindLabel}</span>
                </div>
                <h3 className="thread-title">{item.title}</h3>
                <p className="thread-excerpt">{item.excerpt}</p>
                <div className="thread-meta">
                  <span>{item.authorName}</span>
                  <span>{formatDateVi(item.createdAt)}</span>
                  <span className="mono">{item.replyCount} phản hồi</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section style={{ marginTop: "3.25rem", marginBottom: "1rem" }}>
        <div className="section-header">
          <h2 className="section-title">Thẻ chủ đề phổ biến</h2>
          <Link href="/find" className="btn btn-ghost btn-sm">
            Tìm kiếm nâng cao →
          </Link>
        </div>
        <div className="card-panel">
          <div className="tag-list">
            {popularTags.map((item) => (
              <Link key={item.tag} href={`/topics/${item.tag}`} className="tag-chip mono">
                #{item.tag} <span className="muted">({item.count})</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
