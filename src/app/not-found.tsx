import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "404 — Không tìm thấy trang",
};

export default function NotFound() {
  return (
    <section className="container status-page">
      <div className="hero-terminal status-terminal">
        <div className="code-header">
          <div className="code-dots" aria-hidden="true">
            <span className="code-dot code-dot-red" />
            <span className="code-dot code-dot-amber" />
            <span className="code-dot code-dot-green" />
          </div>
          <span className="code-title">sys::router — status 404</span>
          <span className="code-lang">ENOENT</span>
        </div>

        <div className="status-body">
          <p className="terminal-prompt">$ curl -I https://techblog.local/path</p>
          <div className="status-code mono">404</div>
          <h1 className="hero-title status-title">Không tìm thấy đường dẫn này</h1>
          <p className="hero-subtitle">
            Tài nguyên bạn yêu cầu có thể đã bị di chuyển, đổi đường dẫn hoặc
            không tồn tại trên hệ thống TechBlog — hungsysadmin.
          </p>

          <div className="hero-actions">
            <Link href="/" className="btn btn-primary">
              Về trang chủ
            </Link>
            <Link href="/forum" className="btn btn-secondary">
              Vào diễn đàn
            </Link>
            <Link href="/find" className="btn btn-ghost">
              Tìm kiếm bài viết
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
