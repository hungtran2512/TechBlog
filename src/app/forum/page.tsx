import type { Metadata } from "next";
import Link from "next/link";
import { getCategory } from "@/lib/taxonomy";
import { ForumListClient } from "@/components/ForumListClient";

export const metadata: Metadata = {
  title: "Diễn đàn kỹ thuật",
  description:
    "Hỏi đáp, chia sẻ writeup và thảo luận thực chiến về Bảo mật, Hạ tầng, Mạng, Website và Frameworks.",
};

const VALID_TABS = new Set(["latest", "top", "unsolved", "solved"]);

export default async function ForumPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; tab?: string }>;
}) {
  const query = await searchParams;
  const activeCategory = query.category ? query.category.trim().toLowerCase() : "";
  const rawTab = query.tab ? query.tab.trim().toLowerCase() : "latest";
  const activeTab = VALID_TABS.has(rawTab) ? rawTab : "latest";
  const matchedCategory = activeCategory ? getCategory(activeCategory) : undefined;

  return (
    <div className="container">
      <header className="page-header">
        <nav className="breadcrumb" aria-label="Điều hướng">
          <Link href="/">Trang chủ</Link>
          <span>/</span>
          <span>Diễn đàn</span>
        </nav>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "1rem", flexWrap: "wrap" }}>
          <div>
            <h1 className="page-title">Diễn đàn kỹ thuật</h1>
            <p className="page-subtitle">
              {matchedCategory
                ? `${matchedCategory.name}: ${matchedCategory.description}`
                : "Đặt câu hỏi, bình chọn giải pháp hữu ích và chốt lời giải chính xác cùng cộng đồng."}
            </p>
          </div>
          <Link href="/forum/new" className="btn btn-primary">
            + Đặt câu hỏi mới
          </Link>
        </div>
      </header>

      <ForumListClient activeCategory={activeCategory} activeTab={activeTab} />
    </div>
  );
}
