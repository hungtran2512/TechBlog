"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  acceptCommunityReply,
  addCommunityReply,
  getCommunityThreadById,
  getSavedAuthorName,
  getVotesMap,
  toggleVote,
  type CommunityThread,
} from "@/lib/communityStore";
import {
  compactExcerpt,
  formatDateVi,
  getCategory,
  getThreadKind,
} from "@/lib/taxonomy";
import { CategoryBadge } from "./CategoryBadge";

export function CommunityThreadClient({ threadId }: { threadId: string }) {
  const [thread, setThread] = useState<CommunityThread | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [voted, setVoted] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const found = getCommunityThreadById(threadId) ?? null;
    setThread(found);
    setVoted(Boolean(getVotesMap()[threadId]));
    setAuthorName(getSavedAuthorName());
    setLoaded(true);
  }, [threadId]);

  if (!loaded) {
    return (
      <div className="container" style={{ maxWidth: "56rem", paddingTop: "3rem" }}>
        <p className="muted mono">Đang tải thảo luận #{threadId}...</p>
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="container" style={{ maxWidth: "56rem", paddingTop: "3rem" }}>
        <div className="empty-state">
          <h3>Không tìm thấy thảo luận #{threadId}</h3>
          <p className="muted">
            Chủ đề này chưa tồn tại trên trình duyệt hiện tại hoặc đã bị xóa.
          </p>
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center", marginTop: "1rem" }}>
            <Link href="/forum" className="btn btn-secondary btn-sm">
              Quay lại diễn đàn
            </Link>
            <Link href="/forum/new" className="btn btn-primary btn-sm">
              Tạo thảo luận mới
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const catMeta = getCategory(thread.category);
  const kindMeta = getThreadKind(thread.kind);

  function handleVote() {
    if (!thread) return;
    const res = toggleVote(thread.id);
    setVoted(res.voted);
    const refreshed = getCommunityThreadById(thread.id);
    if (refreshed) setThread(refreshed);
  }

  function handleReplySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!thread) return;
    setError(null);
    setNotice(null);

    if (replyBody.trim().length < 2) {
      setError("Nội dung phản hồi cần tối thiểu 2 ký tự.");
      return;
    }

    const updated = addCommunityReply(
      thread.id,
      authorName || "sysadmin-guest",
      replyBody,
    );
    if (updated) {
      setThread(updated);
      setReplyBody("");
      setNotice("Đã gửi phản hồi thành công!");
    }
  }

  function handleAccept(replyId: string) {
    if (!thread) return;
    const updated = acceptCommunityReply(thread.id, replyId);
    if (updated) {
      setThread(updated);
      setNotice(`Đã đánh dấu phản hồi #${replyId} làm lời giải chính xác.`);
    }
  }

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
        <span className="mono">#{thread.id}</span>
      </nav>

      <header className="article-header">
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center", marginBottom: "0.85rem" }}>
          <CategoryBadge slug={thread.category} />
          <span className={thread.status === "solved" ? "badge badge-solved" : "badge badge-open"}>
            {thread.status === "solved" ? "Đã giải quyết" : "Đang mở"}
          </span>
          <span className="badge badge-format">{kindMeta ? kindMeta.label : "Hỏi đáp"}</span>
          <span className="badge badge-terminal">Cộng đồng</span>
        </div>

        <h1 className="page-title" style={{ fontSize: "clamp(1.5rem, 3vw, 2.2rem)" }}>
          {thread.title}
        </h1>

        <div className="thread-meta" style={{ marginTop: "0.8rem" }}>
          <span className="mono">{thread.authorName}</span>
          <span>{formatDateVi(thread.createdAt)}</span>
          <span className="mono">{thread.replies.length} phản hồi</span>
          <span className="mono">{thread.voteCount} bình chọn</span>
        </div>

        {thread.tags.length > 0 ? (
          <div className="tag-list" style={{ marginTop: "0.9rem" }}>
            {thread.tags.map((tag) => (
              <Link key={tag} href={`/topics/${tag}`} className="tag-chip mono">
                #{tag}
              </Link>
            ))}
          </div>
        ) : null}
      </header>

      <article className="card-panel" style={{ marginBottom: "1.25rem" }}>
        <div className="reply-body" style={{ whiteSpace: "pre-wrap", fontSize: "1rem", lineHeight: 1.75 }}>
          {thread.body}
        </div>
      </article>

      <div className="card-panel" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap", marginBottom: "1.75rem" }}>
        <button type="button" onClick={handleVote} className="btn btn-secondary btn-sm">
          ▲ {voted ? "Đã bình chọn" : "Bình chọn"} ({thread.voteCount})
        </button>
        <span className="muted mono" style={{ fontSize: "0.82rem" }}>
          Chủ đề cộng đồng · #{thread.id}
        </span>
      </div>

      <section style={{ marginBottom: "1.75rem" }}>
        <div className="section-header">
          <h2 className="section-title">Phản hồi từ cộng đồng</h2>
          <span className="badge badge-format mono">{thread.replies.length} phản hồi</span>
        </div>

        {thread.replies.length === 0 ? (
          <div className="empty-state">
            <p className="muted" style={{ margin: 0 }}>
              Chưa có phản hồi nào. Hãy chia sẻ cách xử lý ở khung bên dưới.
            </p>
          </div>
        ) : (
          <div className="reply-list">
            {thread.replies.map((reply) => {
              const isAccepted = reply.isAccepted || thread.acceptedReplyId === reply.id;
              return (
                <article
                  key={reply.id}
                  className={isAccepted ? "reply-card reply-accepted" : "reply-card"}
                >
                  <div className="reply-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                      <strong className="mono">{reply.authorName}</strong>
                      <span className="muted mono" style={{ fontSize: "0.78rem" }}>
                        #{reply.id}
                      </span>
                      {isAccepted ? (
                        <span className="badge badge-solved">✓ Lời giải được chọn</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAccept(reply.id)}
                          className="btn btn-ghost btn-sm"
                          title={compactExcerpt(reply.body, 60)}
                        >
                          Đánh dấu lời giải
                        </button>
                      )}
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
        )}
      </section>

      <section>
        <h2 className="section-title" style={{ marginBottom: "0.85rem" }}>
          Thêm phản hồi
        </h2>
        <div className="form-card">
          <form onSubmit={handleReplySubmit} className="form-grid">
            <div className="field">
              <label className="field-label" htmlFor="reply-author">
                Tên hiển thị
              </label>
              <input
                id="reply-author"
                type="text"
                className="input mono"
                maxLength={60}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Ví dụ: hungsysadmin"
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="reply-body">
                Nội dung phản hồi
              </label>
              <textarea
                id="reply-body"
                className="textarea"
                rows={6}
                required
                minLength={2}
                maxLength={5000}
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                placeholder="Mô tả bước xử lý, lệnh kiểm tra hoặc cấu hình đề xuất..."
              />
            </div>
            {error ? (
              <div className="form-error" role="alert">
                {error}
              </div>
            ) : null}
            {notice ? (
              <div className="form-notice" role="status">
                {notice}
              </div>
            ) : null}
            <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
              <button type="submit" className="btn btn-primary">
                Gửi phản hồi
              </button>
              <Link href="/forum" className="btn btn-ghost">
                Quay lại diễn đàn
              </Link>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
