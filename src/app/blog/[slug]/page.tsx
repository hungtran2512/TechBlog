import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDateVi, getCategory } from "@/lib/taxonomy";
import { ARTICLES, getArticleBySlug, getArticlesByCategory } from "@/data/articles";
import { CategoryBadge } from "@/components/CategoryBadge";
import { CodeBlock } from "@/components/CodeBlock";
import { ArticleComments } from "@/components/ArticleComments";

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    return {
      title: "Không tìm thấy bài viết",
      description: "Bài viết kỹ thuật bạn tìm không tồn tại hoặc đã được di chuyển.",
    };
  }
  return {
    title: article.title,
    description: article.excerpt,
  };
}

function calloutLabel(kind: "security" | "warning" | "tip"): string {
  if (kind === "security") return "Lưu ý bảo mật";
  if (kind === "warning") return "Cảnh báo vận hành";
  return "Mẹo thực chiến";
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    notFound();
  }

  const category = getCategory(article.category);
  const related = getArticlesByCategory(article.category)
    .filter((a) => a.slug !== article.slug)
    .slice(0, 3);

  return (
    <div className="container">
      <nav className="breadcrumb" aria-label="Điều hướng">
        <Link href="/">Trang chủ</Link>
        <span>/</span>
        <Link href="/blog">Blog</Link>
        <span>/</span>
        {category ? (
          <>
            <Link href={`/topics/${category.slug}`}>{category.name}</Link>
            <span>/</span>
          </>
        ) : null}
        <span>{article.format}</span>
      </nav>

      <header className="article-header">
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", marginBottom: "0.9rem" }}>
          <CategoryBadge slug={article.category} />
          <span className="badge badge-format">{article.format}</span>
          {article.featured ? <span className="badge badge-terminal">Nổi bật</span> : null}
        </div>
        <h1 className="page-title" style={{ maxWidth: "46rem" }}>
          {article.title}
        </h1>
        <p className="page-subtitle" style={{ maxWidth: "48rem" }}>
          {article.excerpt}
        </p>
        <div className="thread-meta" style={{ marginTop: "1rem" }}>
          <span className="mono">{article.author}</span>
          <span>{formatDateVi(article.publishedAt)}</span>
          <span className="mono">{article.readMinutes} phút đọc</span>
        </div>
        <div className="tag-list" style={{ marginTop: "0.95rem" }}>
          {article.tags.map((tag) => (
            <Link key={tag} href={`/topics/${tag}`} className="tag-chip mono">
              #{tag}
            </Link>
          ))}
        </div>
      </header>

      <div className="article-layout">
        <article className="article-body">
          {article.sections.map((section) => {
            const bullets = section.bullets;
            const code = section.code;
            const callout = section.callout;
            return (
              <section key={section.id} id={section.id} style={{ scrollMarginTop: "5.5rem", marginBottom: "2.25rem" }}>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((paragraph, idx) => (
                  <p key={`${section.id}-p-${idx}`}>{paragraph}</p>
                ))}
                {bullets && bullets.length > 0 ? (
                  <ul>
                    {bullets.map((bullet, idx) => (
                      <li key={`${section.id}-b-${idx}`}>{bullet}</li>
                    ))}
                  </ul>
                ) : null}
                {code ? (
                  <CodeBlock
                    title={code.title}
                    language={code.language}
                    code={code.content}
                  />
                ) : null}
                {callout ? (
                  <aside className={`callout callout-${callout.kind}`}>
                    <p className="mono" style={{ margin: "0 0 0.35rem", fontSize: "0.78rem", textTransform: "uppercase" }}>
                      {calloutLabel(callout.kind)}
                    </p>
                    <strong style={{ display: "block", marginBottom: "0.3rem" }}>
                      {callout.title}
                    </strong>
                    <p style={{ margin: 0 }}>{callout.body}</p>
                  </aside>
                ) : null}
              </section>
            );
          })}
        </article>

        <aside className="article-toc">
          <div className="card-panel">
            <p className="mono muted" style={{ fontSize: "0.78rem", margin: "0 0 0.7rem", textTransform: "uppercase" }}>
              Mục lục bài viết
            </p>
            <ul className="toc-list">
              {article.sections.map((section, index) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="toc-link">
                    <span className="mono muted">{index + 1 < 10 ? `0${index + 1}` : `${index + 1}`}.</span>{" "}
                    {section.heading}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {related.length > 0 ? (
            <div className="card-panel" style={{ marginTop: "1rem" }}>
              <p className="mono muted" style={{ fontSize: "0.78rem", margin: "0 0 0.7rem", textTransform: "uppercase" }}>
                Cùng chủ đề
              </p>
              <div style={{ display: "grid", gap: "0.75rem" }}>
                {related.map((item) => (
                  <Link key={item.slug} href={`/blog/${item.slug}`} className="toc-related-link">
                    <strong style={{ display: "block", fontSize: "0.92rem", lineHeight: 1.4 }}>
                      {item.title}
                    </strong>
                    <span className="muted mono" style={{ fontSize: "0.76rem" }}>
                      {item.format} · {item.readMinutes} phút đọc
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          <div className="card-panel" style={{ marginTop: "1rem" }}>
            <p style={{ margin: "0 0 0.6rem", fontSize: "0.9rem" }}>
              Gặp vấn đề khi áp dụng cấu hình này?
            </p>
            <Link href="/forum/new" className="btn btn-secondary btn-sm btn-block">
              Mở thảo luận trên diễn đàn
            </Link>
          </div>
        </aside>
      </div>

      <ArticleComments articleSlug={article.slug} />
    </div>
  );
}
