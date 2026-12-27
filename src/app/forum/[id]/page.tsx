import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  compactExcerpt,
  formatDateVi,
  getCategory,
  getThreadKind,
  isPositiveDigits,
} from "@/lib/taxonomy";
import { STARTER_THREADS, getStarterThreadBySlug } from "@/data/starterThreads";
import { CategoryBadge } from "@/components/CategoryBadge";
import { CodeBlock } from "@/components/CodeBlock";
import { CommunityThreadClient } from "@/components/CommunityThreadClient";

export function generateStaticParams() {
  return STARTER_THREADS.map((t) => ({ id: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (isPositiveDigits(id)) {
    return {
      title: `Thảo luận #${id}`,
      description: "Thảo luận kỹ thuật cộng đồng trên TechBlog — hungsysadmin.",
    };
  }
  const starter = getStarterThreadBySlug(id);
  if (!starter) {
    return {
      title: "Không tìm thấy thảo luận",
      description: "Chủ đề thảo luận bạn tìm không tồn tại.",
    };
  }
  return {
    title: starter.title,
    description: compactExcerpt(starter.body, 155),
  };
}

export default async function ThreadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (isPositiveDigits(id)) {
    return <CommunityThreadClient threadId={id} />;
  }

  const starter = getStarterThreadBySlug(id);
  if (!starter) {
    notFound();
  }

  const catMeta = getCategory(starter.category);
  const kindMeta = getThreadKind(starter.kind);
  const starterRole = starter.authorRole;
  const codeSnippet = starter.codeSnippet;

  return (
    <div className="container" style={{ maxWidth: "56rem" }}>
      <nav className="breadcrumb" aria-label="Điều hướng">
        <Link href="/">Trang chủ</Link>
        <span>/</span>
        <Link href="/forum">Diễn đàn</Link>
        <span>/</span>
        {catMeta ? (
          <>
            <Link href={`/topics/${catMeta.slug}`}>{catMeta.name}</Link>
            <span>/</span>
          </>
        ) : null}
        <span>Thảo luận mẫu</span>
      </nav>

      <header className="article-header">
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center", marginBottom: "0.85rem" }}>
          <CategoryBadge slug={starter.category} />
          <span className={starter.status === "solved" ? "badge badge-solved" : "badge badge-open"}>
            {starter.status === "solved" ? "Đã giải quyết" : "Đang mở"}
          </span>
          <span className="badge badge-format">{kindMeta ? kindMeta.label : "Hỏi đáp"}</span>
          <span className="badge badge-infra">Mẫu</span>
        </div>

        <h1 className="page-title" style={{ fontSize: "clamp(1.5rem, 3vw, 2.2rem)" }}>
          {starter.title}
        </h1>

        <div className="thread-meta" style={{ marginTop: "0.8rem" }}>
          <span className="mono">
            {starter.authorName}
            {starterRole ? ` (${starterRole})` : ""}
          </span>
          <span>{formatDateVi(starter.createdAt)}</span>
          <span className="mono">{starter.voteCount} bình chọn</span>
          <span className="mono">{starter.replies.length} phản hồi</span>
        </div>

        <div className="tag-list" style={{ marginTop: "0.9rem" }}>
          {starter.tags.map((tag) => (
            <Link key={tag} href={`/topics/${tag}`} className="tag-chip mono">
              #{tag}
            </Link>
          ))}
        </div>
      </header>

      <article className="card-panel" style={{ marginBottom: "1.5rem" }}>
        <div className="reply-body" style={{ whiteSpace: "pre-wrap", fontSize: "1rem", lineHeight: 1.75 }}>
          {starter.body}
        </div>
        {codeSnippet ? (
          <div style={{ marginTop: "1.25rem" }}>
            <CodeBlock
              title={codeSnippet.title}
              language={codeSnippet.language}
              code={codeSnippet.content}
            />
          </div>
        ) : null}
      </article>

      <section style={{ marginBottom: "2rem" }}>
        <div className="section-header">
          <h2 className="section-title">Các phản hồi ({starter.replies.length})</h2>
          <span className={starter.status === "solved" ? "badge badge-solved" : "badge badge-open"}>
            {starter.status === "solved" ? "Đã có lời giải" : "Tham khảo"}
          </span>
        </div>

        <div className="reply-list">
          {starter.replies.map((reply) => {
            const replyRole = reply.authorRole;
            return (
              <article
                key={reply.id}
                className={reply.isAccepted ? "reply-card reply-accepted" : "reply-card"}
              >
                <div className="reply-header">
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                    <strong className="mono">{reply.authorName}</strong>
                    {replyRole ? (
                      <span className="badge badge-format">{replyRole}</span>
                    ) : null}
                    {reply.isAccepted ? (
                      <span className="badge badge-solved">✓ Lời giải được chọn</span>
                    ) : null}
                  </div>
                  <span className="muted mono" style={{ fontSize: "0.78rem" }}>
                    {formatDateVi(reply.createdAt)}
                  </span>
                </div>
                <div className="reply-body" style={{ whiteSpace: "pre-wrap" }}>
                  {reply.body}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div className="auth-banner">
        <div>
          <strong style={{ display: "block", marginBottom: "0.25rem" }}>
            Đây là chủ đề mẫu tham khảo
          </strong>
          <p className="muted" style={{ margin: 0 }}>
            Bạn đang gặp tình huống tương tự hoặc muốn thảo luận trực tiếp với cộng đồng? Hãy tạo luồng mới.
          </p>
        </div>
        <Link href="/forum/new" className="btn btn-primary btn-sm">
          Mở thảo luận mới
        </Link>
      </div>
    </div>
  );
}
