"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CATEGORIES,
  compactExcerpt,
  formatDateVi,
  getThreadKind,
  parseDateSortKey,
  type CategorySlug,
} from "@/lib/taxonomy";
import { STARTER_THREADS } from "@/data/starterThreads";
import { getCommunityThreads, getVotesMap } from "@/lib/communityStore";
import { CategoryBadge } from "./CategoryBadge";

const TABS: Array<{ id: string; label: string }> = [
  { id: "latest", label: "Mới nhất" },
  { id: "top", label: "Nổi bật" },
  { id: "unsolved", label: "Chưa có lời giải" },
  { id: "solved", label: "Đã giải quyết" },
];

interface UnifiedThread {
  key: string;
  href: string;
  title: string;
  excerpt: string;
  category: CategorySlug;
  kindLabel: string;
  status: "open" | "solved";
  voteCount: number;
  replyCount: number;
  authorName: string;
  createdAt: string | number | null;
  sortTime: number;
  tags: string[];
  source: "community" | "starter";
}

function buildForumHref(category?: string, tab?: string): string {
  const parts: string[] = [];
  if (category) parts.push(`category=${encodeURIComponent(category)}`);
  if (tab && tab !== "latest") parts.push(`tab=${encodeURIComponent(tab)}`);
  return parts.length > 0 ? `/forum?${parts.join("&")}` : "/forum";
}

export function ForumListClient({
  activeCategory,
  activeTab,
}: {
  activeCategory: string;
  activeTab: string;
}) {
  const [communityThreads, setCommunityThreads] = useState<UnifiedThread[]>([]);
  const [votesMap, setVotesMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const stored = getCommunityThreads();
    setVotesMap(getVotesMap());
    setCommunityThreads(
      stored.map((t) => {
        const kindMeta = getThreadKind(t.kind);
        return {
          key: `db-${t.id}`,
          href: `/forum/${t.id}`,
          title: t.title,
          excerpt: compactExcerpt(t.body),
          category: t.category,
          kindLabel: kindMeta ? kindMeta.label : "Hỏi đáp",
          status: t.status,
          voteCount: t.voteCount,
          replyCount: t.replies.length,
          authorName: t.authorName,
          createdAt: t.createdAt,
          sortTime: parseDateSortKey(t.createdAt) || Number(t.id) || 0,
          tags: t.tags,
          source: "community",
        };
      }),
    );
  }, []);

  const starterUnified: UnifiedThread[] = STARTER_THREADS.map((t) => {
    const kindMeta = getThreadKind(t.kind);
    const extraVote = votesMap[t.slug] ? 1 : 0;
    return {
      key: `st-${t.slug}`,
      href: `/forum/${t.slug}`,
      title: t.title,
      excerpt: compactExcerpt(t.body),
      category: t.category,
      kindLabel: kindMeta ? kindMeta.label : "Hỏi đáp",
      status: t.status,
      voteCount: t.voteCount + extraVote,
      replyCount: t.replies.length,
      authorName: t.authorName,
      createdAt: t.createdAt ?? null,
      sortTime: parseDateSortKey(t.createdAt),
      tags: t.tags,
      source: "starter",
    };
  });

  const allThreads = [...communityThreads, ...starterUnified];

  const categoryFiltered = activeCategory
    ? allThreads.filter((t) => t.category === activeCategory)
    : allThreads;

  let visible = categoryFiltered;
  if (activeTab === "unsolved") {
    visible = categoryFiltered.filter((t) => t.status !== "solved");
  } else if (activeTab === "solved") {
    visible = categoryFiltered.filter((t) => t.status === "solved");
  }

  visible = [...visible].sort((a, b) => {
    if (activeTab === "top") {
      if (b.voteCount !== a.voteCount) return b.voteCount - a.voteCount;
      return b.sortTime - a.sortTime;
    }
    if (b.sortTime !== a.sortTime) return b.sortTime - a.sortTime;
    return b.voteCount - a.voteCount;
  });

  return (
    <>
      <div className="filter-bar" aria-label="Sắp xếp và trạng thái">
        {TABS.map((tab) => (
          <Link
            key={tab.id}
            href={buildForumHref(activeCategory || undefined, tab.id)}
            className={activeTab === tab.id ? "filter-pill filter-pill-active" : "filter-pill"}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="filter-bar" aria-label="Lọc theo trụ cột" style={{ marginTop: "-0.35rem" }}>
        <Link
          href={buildForumHref(undefined, activeTab)}
          className={!activeCategory ? "filter-pill filter-pill-active" : "filter-pill"}
        >
          Tất cả ({allThreads.length})
        </Link>
        {CATEGORIES.map((cat) => {
          const count = allThreads.filter((t) => t.category === cat.slug).length;
          return (
            <Link
              key={cat.slug}
              href={buildForumHref(cat.slug, activeTab)}
              className={activeCategory === cat.slug ? "filter-pill filter-pill-active" : "filter-pill"}
            >
              {cat.name} ({count})
            </Link>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="empty-state">
          <h3>Chưa có thảo luận phù hợp bộ lọc</h3>
          <p className="muted">
            Hãy thử chuyển tab hoặc khởi tạo chủ đề đầu tiên cho chuyên mục này.
          </p>
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center", flexWrap: "wrap", marginTop: "1rem" }}>
            <Link href="/forum" className="btn btn-secondary btn-sm">
              Xem tất cả thảo luận
            </Link>
            <Link href="/forum/new" className="btn btn-primary btn-sm">
              Tạo thảo luận mới
            </Link>
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "0.8rem" }}>
          {visible.map((item) => (
            <Link key={item.key} href={item.href} className="thread-row">
              <div className="thread-votes">
                <strong className="mono">{item.voteCount}</strong>
                <span className="muted">bình chọn</span>
                <span className="mono muted" style={{ fontSize: "0.75rem", marginTop: "0.25rem" }}>
                  {item.replyCount} tl
                </span>
              </div>
              <div className="thread-content">
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", alignItems: "center", marginBottom: "0.4rem" }}>
                  <CategoryBadge slug={item.category} />
                  <span className={item.status === "solved" ? "badge badge-solved" : "badge badge-open"}>
                    {item.status === "solved" ? "Đã giải quyết" : "Đang mở"}
                  </span>
                  <span className="badge badge-format">{item.kindLabel}</span>
                  {item.source === "community" ? (
                    <span className="badge badge-terminal">Cộng đồng</span>
                  ) : (
                    <span className="badge badge-infra">Mẫu</span>
                  )}
                </div>
                <h2 className="thread-title">{item.title}</h2>
                <p className="thread-excerpt">{item.excerpt}</p>
                {item.tags.length > 0 ? (
                  <div className="tag-list" style={{ marginBottom: "0.55rem" }}>
                    {item.tags.slice(0, 5).map((tag) => (
                      <span key={tag} className="tag-chip mono">
                        #{tag}
                      </span>
                    ))}
                  </div>
                ) : null}
                <div className="thread-meta">
                  <span className="mono">{item.authorName}</span>
                  <span>{formatDateVi(item.createdAt)}</span>
                  <span className="mono">{item.replyCount} phản hồi</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
