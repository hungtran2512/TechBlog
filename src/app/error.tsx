"use client";

import Link from "next/link";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="container status-page">
      <div className="hero-terminal status-terminal status-terminal-error">
        <div className="code-header">
          <div className="code-dots" aria-hidden="true">
            <span className="code-dot code-dot-red" />
            <span className="code-dot code-dot-amber" />
            <span className="code-dot code-dot-green" />
          </div>
          <span className="code-title">sys::runtime — status 500</span>
          <span className="code-lang">EFAULT</span>
        </div>

        <div className="status-body">
          <p className="terminal-prompt">$ journalctl -u techblog --err -n 1</p>
          <div className="status-code status-code-error mono">500</div>
          <h1 className="hero-title status-title">Đã xảy ra sự cố tạm thời</h1>
          <p className="hero-subtitle">
            Yêu cầu không thể hoàn tất lúc này. Vui lòng thử tải lại trang hoặc
            quay về trang chủ để tiếp tục đọc bài và trao đổi trên diễn đàn.
          </p>

          <div className="hero-actions">
            <button type="button" onClick={reset} className="btn btn-primary">
              Tải lại trang
            </button>
            <Link href="/forum" className="btn btn-secondary">
              Mở diễn đàn
            </Link>
            <Link href="/" className="btn btn-ghost">
              Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
