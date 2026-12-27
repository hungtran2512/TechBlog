import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES } from "@/lib/taxonomy";
import { ARTICLES, getAllTags } from "@/data/articles";
import { STARTER_THREADS } from "@/data/starterThreads";
import { CategoryBadge } from "@/components/CategoryBadge";

export const metadata: Metadata = {
  title: "Chủ đề & Thẻ",
  description:
    "Khám phá 5 trụ cột công nghệ (Bảo mật, Hạ tầng, Mạng, Website, Frameworks) và toàn bộ thẻ kỹ thuật.",
};

function addTag(
  entries: Array<{ tag: string; count: number }>,
  raw: string,
  delta: number,
): void {
  const key = raw.trim().toLowerCase();
  if (!key) return;
  const existing = entries.find((entry) => entry.tag === key);
  if (existing) {
    existing.count = existing.count + delta;
  } else {
    entries.push({ tag: key, count: delta });
  }
}

export default function TopicsPage() {
  const tagEntries: Array<{ tag: string; count: number }> = [];

  for (const item of getAllTags()) {
    addTag(tagEntries, item.tag, item.count);
  }
  for (const s of STARTER_THREADS) {
    for (const tag of s.tags) {
      addTag(tagEntries, tag, 1);
    }
  }

  const allTags = tagEntries.sort((a, b) =>
    b.count !== a.count ? b.count - a.count : a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0,
  );

  return (
    <div className="container">
      <header className="page-header">
        <nav className="breadcrumb" aria-label="Điều hướng">
          <Link href="/">Trang chủ</Link>
          <span>/</span>
          <span>Chủ đề</span>
        </nav>
        <h1 className="page-title">5 trụ cột &amp; hệ thống thẻ</h1>
        <p className="page-subtitle">
          Chọn một trụ cột để xem toàn bộ bài viết chuyên sâu lẫn thảo luận cộng đồng liên quan.
        </p>
      </header>

      <section style={{ marginBottom: "2.75rem" }}>
        <div className="pillar-grid">
          {CATEGORIES.map((cat) => {
            const articlesCount = ARTICLES.filter((a) => a.category === cat.slug).length;
            const threadsCount = STARTER_THREADS.filter((s) => s.category === cat.slug).length;
            return (
              <Link key={cat.slug} href={`/topics/${cat.slug}`} className="pillar-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                  <CategoryBadge slug={cat.slug} />
                  <span className="mono muted" style={{ fontSize: "0.78rem", whiteSpace: "nowrap" }}>
                    {articlesCount + threadsCount} mục
                  </span>
                </div>
                <h2 style={{ margin: "0.9rem 0 0.4rem", fontSize: "1.2rem" }}>{cat.name}</h2>
                <p className="muted" style={{ margin: "0 0 1rem", fontSize: "0.9rem", lineHeight: 1.55 }}>
                  {cat.description}
                </p>
                <div className="thread-meta">
                  <span className="mono">{articlesCount} bài viết</span>
                  <span className="mono">{threadsCount} thảo luận</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <div className="section-header">
          <h2 className="section-title">Tất cả thẻ kỹ thuật ({allTags.length})</h2>
          <Link href="/find" className="btn btn-ghost btn-sm">
            Tìm theo từ khóa →
          </Link>
        </div>
        <div className="card-panel">
          <div className="tag-list">
            {allTags.map((item) => (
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
