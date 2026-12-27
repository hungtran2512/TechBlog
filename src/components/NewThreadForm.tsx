"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CATEGORIES,
  THREAD_KINDS,
  parseTags,
  type CategorySlug,
  type ThreadKind,
} from "@/lib/taxonomy";
import { createCommunityThread, getSavedAuthorName } from "@/lib/communityStore";

export function NewThreadForm() {
  const router = useRouter();
  const [authorName, setAuthorName] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CategorySlug>("security");
  const [kind, setKind] = useState<ThreadKind>("qa");
  const [tagsRaw, setTagsRaw] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAuthorName(getSavedAuthorName());
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 5) {
      setError("Tiêu đề cần tối thiểu 5 ký tự.");
      return;
    }
    if (body.trim().length < 10) {
      setError("Nội dung chi tiết cần tối thiểu 10 ký tự.");
      return;
    }

    const created = createCommunityThread({
      title,
      body,
      category,
      kind,
      tags: parseTags(tagsRaw),
      authorName: authorName || "sysadmin-guest",
    });

    router.push(`/forum/${created.id}`);
  }

  return (
    <div className="form-card">
      <form onSubmit={handleSubmit} className="form-grid">
        <div className="field">
          <label className="field-label" htmlFor="thread-author">
            Tên hiển thị
          </label>
          <input
            id="thread-author"
            type="text"
            className="input mono"
            maxLength={60}
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Ví dụ: hungsysadmin"
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="thread-title">
            Tiêu đề thảo luận
          </label>
          <input
            id="thread-title"
            type="text"
            className="input"
            required
            minLength={5}
            maxLength={180}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: Nginx reverse proxy trả lỗi 502 khi bật HTTP/2 và keepalive"
          />
        </div>

        <div className="grid-2">
          <div className="field">
            <label className="field-label" htmlFor="thread-category">
              Chuyên mục (trụ cột)
            </label>
            <select
              id="thread-category"
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value as CategorySlug)}
              required
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name} ({cat.promptPrefix})
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="thread-kind">
              Loại bài đăng
            </label>
            <select
              id="thread-kind"
              className="select"
              value={kind}
              onChange={(e) => setKind(e.target.value as ThreadKind)}
              required
            >
              {THREAD_KINDS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="thread-tags">
            Thẻ (phân tách bằng dấu phẩy, tối đa 6 thẻ)
          </label>
          <input
            id="thread-tags"
            type="text"
            className="input mono"
            maxLength={240}
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            placeholder="nginx, tls, systemd, wireguard"
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="thread-body">
            Nội dung chi tiết
          </label>
          <textarea
            id="thread-body"
            className="textarea"
            rows={10}
            required
            minLength={10}
            maxLength={8000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={
              "1. Môi trường (OS, kernel, phiên bản dịch vụ)\n2. Hiện tượng / lỗi ghi nhận được\n3. Cấu hình hoặc lệnh đã thử\n4. Kỳ vọng kết quả"
            }
          />
        </div>

        {error ? (
          <div className="form-error" role="alert">
            {error}
          </div>
        ) : null}

        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
          <button type="submit" className="btn btn-primary">
            Đăng thảo luận
          </button>
          <Link href="/forum" className="btn btn-ghost">
            Hủy
          </Link>
        </div>
      </form>
    </div>
  );
}
