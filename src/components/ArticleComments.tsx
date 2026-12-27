"use client";

import { useEffect, useState } from "react";
import {
  addArticleComment,
  getArticleComments,
  getSavedAuthorName,
  type ArticleComment,
} from "@/lib/communityStore";
import { formatDateVi } from "@/lib/taxonomy";

export function ArticleComments({ articleSlug }: { articleSlug: string }) {
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [authorName, setAuthorName] = useState("");
  const [body, setBody] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setComments(getArticleComments(articleSlug));
    setAuthorName(getSavedAuthorName());
  }, [articleSlug]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const trimmedBody = body.trim();
    if (trimmedBody.length < 2) {
      setError("Nội dung bình luận cần tối thiểu 2 ký tự.");
      return;
    }

    const updated = addArticleComment(
      articleSlug,
      authorName || "sysadmin-guest",
      trimmedBody,
    );
    setComments(updated);
    setBody("");
    setNotice("Đã gửi bình luận thành công! Nội dung đã hiển thị ngay bên dưới.");
  }

  return (
    <section style={{ marginTop: "3rem", maxWidth: "50rem" }}>
      <div className="section-header">
        <h2 className="section-title">Bình luận kỹ thuật</h2>
        <span className="muted mono" style={{ fontSize: "0.85rem" }}>
          {comments.length} bình luận
        </span>
      </div>

      <div className="form-card" style={{ marginBottom: "1.5rem" }}>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="article-comment-author">
              Tên hiển thị
            </label>
            <input
              id="article-comment-author"
              type="text"
              className="input mono"
              maxLength={60}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Ví dụ: hungsysadmin hoặc tên của bạn"
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="article-comment-body">
              Gửi bình luận của bạn
            </label>
            <textarea
              id="article-comment-body"
              className="textarea"
              rows={4}
              required
              minLength={2}
              maxLength={3000}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Chia sẻ kinh nghiệm vận hành, bổ sung cấu hình hoặc góp ý cho bài viết..."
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
              Gửi bình luận
            </button>
            <span className="muted" style={{ fontSize: "0.82rem" }}>
              Tối đa 3.000 ký tự. Không đăng thông tin nhạy cảm hoặc khóa bí mật.
            </span>
          </div>
        </form>
      </div>

      {comments.length === 0 ? (
        <div className="empty-state">
          <p className="muted" style={{ margin: 0 }}>
            Chưa có bình luận nào cho bài viết này. Hãy là người đầu tiên mở đầu trao đổi.
          </p>
        </div>
      ) : (
        <div className="comment-list">
          {comments.map((comment) => (
            <article key={comment.id} className="comment-card">
              <div className="reply-header">
                <strong className="mono">{comment.authorName}</strong>
                <span className="muted mono" style={{ fontSize: "0.78rem" }}>
                  {formatDateVi(comment.createdAt)}
                </span>
              </div>
              <p className="reply-body" style={{ whiteSpace: "pre-wrap" }}>
                {comment.body}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
