import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { BrandMark } from "@/components/BrandMark";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: {
    default: "TechBlog — hungsysadmin",
    template: "%s · TechBlog — hungsysadmin",
  },
  description:
    "Blog & Diễn đàn công nghệ về Bảo mật, Hạ tầng, Mạng, Website và Frameworks bởi hungsysadmin.",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#090d14",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" data-theme="dark" suppressHydrationWarning>
      <body>
        <div className="site-shell">
          <header className="site-header">
            <div className="header-inner">
              <Link
                href="/"
                className="brand-link"
                title="Trang chủ TechBlog — hungsysadmin"
              >
                <BrandMark />
              </Link>

              <nav className="site-nav" aria-label="Điều hướng chính">
                <Link href="/" className="nav-link">
                  Trang chủ
                </Link>
                <Link href="/blog" className="nav-link">
                  Blog
                </Link>
                <Link href="/forum" className="nav-link">
                  Diễn đàn
                </Link>
                <Link href="/topics" className="nav-link">
                  Chủ đề
                </Link>
                <Link href="/find" className="nav-link">
                  Tìm kiếm
                </Link>
              </nav>

              <div className="header-actions">
                <ThemeToggle />
                <Link className="btn btn-primary btn-sm" href="/forum/new">
                  Đặt câu hỏi
                </Link>
              </div>
            </div>
          </header>

          <main className="site-main">{children}</main>

          <footer className="site-footer">
            <div className="footer-inner">
              <div className="footer-grid">
                <div className="footer-brand">
                  <Link href="/" className="brand-link">
                    <BrandMark />
                  </Link>
                  <p className="footer-bio">
                    Blog &amp; diễn đàn kỹ thuật thực chiến bởi{" "}
                    <span className="mono">hungsysadmin</span>. Tập trung vào bảo
                    mật production, hạ tầng Linux/cloud, mạng WireGuard, tối ưu web
                    và kiến trúc framework hiện đại.
                  </p>
                </div>

                <div>
                  <h3 className="footer-col-title">5 Trụ cột</h3>
                  <ul className="footer-links">
                    <li>
                      <Link href="/topics/security">
                        <span className="mono muted">sec://</span> Bảo mật
                      </Link>
                    </li>
                    <li>
                      <Link href="/topics/infrastructure">
                        <span className="mono muted">infra://</span> Hạ tầng
                      </Link>
                    </li>
                    <li>
                      <Link href="/topics/networking">
                        <span className="mono muted">net://</span> Mạng
                      </Link>
                    </li>
                    <li>
                      <Link href="/topics/web">
                        <span className="mono muted">web://</span> Website
                      </Link>
                    </li>
                    <li>
                      <Link href="/topics/frameworks">
                        <span className="mono muted">fw://</span> Frameworks
                      </Link>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="footer-col-title">Điều hướng</h3>
                  <ul className="footer-links">
                    <li>
                      <Link href="/blog">Bài viết chuyên sâu</Link>
                    </li>
                    <li>
                      <Link href="/forum">Diễn đàn Q&amp;A</Link>
                    </li>
                    <li>
                      <Link href="/forum/new">Đặt câu hỏi mới</Link>
                    </li>
                    <li>
                      <Link href="/topics">Tổng hợp chủ đề &amp; tag</Link>
                    </li>
                    <li>
                      <Link href="/find">Tìm kiếm toàn trang</Link>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="footer-bottom">
                <span>© 2026 TechBlog — hungsysadmin</span>
                <span className="footer-status mono">
                  <span className="status-dot" aria-hidden="true" />
                  sys::online · tls-1.3 · hardened
                </span>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
