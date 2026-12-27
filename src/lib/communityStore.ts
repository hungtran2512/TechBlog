import type { CategorySlug, ThreadKind } from "./taxonomy";

export interface CommunityReply {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
  isAccepted?: boolean;
}

export interface CommunityThread {
  id: string;
  title: string;
  body: string;
  category: CategorySlug;
  kind: ThreadKind;
  tags: string[];
  authorName: string;
  status: "open" | "solved";
  voteCount: number;
  acceptedReplyId?: string | null;
  createdAt: string;
  replies: CommunityReply[];
}

export interface ArticleComment {
  id: string;
  articleSlug: string;
  authorName: string;
  body: string;
  createdAt: string;
}

const THREADS_KEY = "techblog_threads_v1";
const COMMENTS_KEY = "techblog_comments_v1";
const VOTES_KEY = "techblog_votes_v1";
const AUTHOR_KEY = "techblog_author_v1";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getSavedAuthorName(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(AUTHOR_KEY) ?? "";
}

export function saveAuthorName(name: string): void {
  if (typeof window === "undefined") return;
  const clean = name.trim();
  if (clean) {
    window.localStorage.setItem(AUTHOR_KEY, clean);
  }
}

export function getCommunityThreads(): CommunityThread[] {
  if (typeof window === "undefined") return [];
  return safeParse<CommunityThread[]>(window.localStorage.getItem(THREADS_KEY), []);
}

function saveCommunityThreads(threads: CommunityThread[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(THREADS_KEY, JSON.stringify(threads));
}

export function getCommunityThreadById(id: string): CommunityThread | undefined {
  return getCommunityThreads().find((t) => t.id === id);
}

export function createCommunityThread(input: {
  title: string;
  body: string;
  category: CategorySlug;
  kind: ThreadKind;
  tags: string[];
  authorName: string;
}): CommunityThread {
  const threads = getCommunityThreads();
  const nextNum =
    threads.reduce((max, t) => {
      const n = Number(t.id);
      return Number.isFinite(n) && n > max ? n : max;
    }, 100) + 1;

  const authorName = input.authorName.trim() || "sysadmin-guest";
  saveAuthorName(authorName);

  const created: CommunityThread = {
    id: String(nextNum),
    title: input.title.trim(),
    body: input.body.trim(),
    category: input.category,
    kind: input.kind,
    tags: input.tags,
    authorName,
    status: "open",
    voteCount: 1,
    acceptedReplyId: null,
    createdAt: new Date().toISOString(),
    replies: [],
  };

  saveCommunityThreads([created, ...threads]);
  return created;
}

export function addCommunityReply(
  threadId: string,
  authorName: string,
  body: string,
): CommunityThread | null {
  const threads = getCommunityThreads();
  const idx = threads.findIndex((t) => t.id === threadId);
  if (idx === -1) return null;

  const cleanAuthor = authorName.trim() || "sysadmin-guest";
  saveAuthorName(cleanAuthor);

  const thread = threads[idx];
  const reply: CommunityReply = {
    id: String(thread.replies.length + 1),
    authorName: cleanAuthor,
    body: body.trim(),
    createdAt: new Date().toISOString(),
    isAccepted: false,
  };

  const updated: CommunityThread = {
    ...thread,
    replies: [...thread.replies, reply],
  };

  threads[idx] = updated;
  saveCommunityThreads(threads);
  return updated;
}

export function acceptCommunityReply(
  threadId: string,
  replyId: string,
): CommunityThread | null {
  const threads = getCommunityThreads();
  const idx = threads.findIndex((t) => t.id === threadId);
  if (idx === -1) return null;

  const thread = threads[idx];
  const updated: CommunityThread = {
    ...thread,
    status: "solved",
    acceptedReplyId: replyId,
    replies: thread.replies.map((r) => ({
      ...r,
      isAccepted: r.id === replyId,
    })),
  };

  threads[idx] = updated;
  saveCommunityThreads(threads);
  return updated;
}

export function getVotesMap(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  return safeParse<Record<string, boolean>>(window.localStorage.getItem(VOTES_KEY), {});
}

export function toggleVote(threadKey: string): { voted: boolean; delta: number } {
  if (typeof window === "undefined") return { voted: false, delta: 0 };
  const map = getVotesMap();
  const currentlyVoted = Boolean(map[threadKey]);
  const nextVoted = !currentlyVoted;
  map[threadKey] = nextVoted;
  window.localStorage.setItem(VOTES_KEY, JSON.stringify(map));

  // If it's a community thread ID, persist voteCount change too
  const threads = getCommunityThreads();
  const idx = threads.findIndex((t) => t.id === threadKey);
  if (idx !== -1) {
    threads[idx] = {
      ...threads[idx],
      voteCount: Math.max(0, threads[idx].voteCount + (nextVoted ? 1 : -1)),
    };
    saveCommunityThreads(threads);
  }

  return { voted: nextVoted, delta: nextVoted ? 1 : -1 };
}

export function getArticleComments(articleSlug: string): ArticleComment[] {
  if (typeof window === "undefined") return [];
  const all = safeParse<ArticleComment[]>(window.localStorage.getItem(COMMENTS_KEY), []);
  return all.filter((c) => c.articleSlug === articleSlug);
}

export function addArticleComment(
  articleSlug: string,
  authorName: string,
  body: string,
): ArticleComment[] {
  if (typeof window === "undefined") return [];
  const cleanAuthor = authorName.trim() || "sysadmin-guest";
  saveAuthorName(cleanAuthor);

  const all = safeParse<ArticleComment[]>(window.localStorage.getItem(COMMENTS_KEY), []);
  const comment: ArticleComment = {
    id: `${Date.now()}`,
    articleSlug,
    authorName: cleanAuthor,
    body: body.trim(),
    createdAt: new Date().toISOString(),
  };
  const nextAll = [comment, ...all];
  window.localStorage.setItem(COMMENTS_KEY, JSON.stringify(nextAll));
  return nextAll.filter((c) => c.articleSlug === articleSlug);
}
