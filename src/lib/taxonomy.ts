export type CategorySlug =
  | "security"
  | "infrastructure"
  | "networking"
  | "web"
  | "frameworks";

export type ThreadKind = "qa" | "discussion" | "writeup" | "showcase";

export interface CategoryMeta {
  slug: CategorySlug;
  name: string;
  shortLabel: string;
  promptPrefix: string;
  description: string;
  tone: "terminal" | "infra";
}

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: "security",
    name: "Bảo mật",
    shortLabel: "Sec",
    promptPrefix: "sec://",
    description:
      "Hardening hệ thống, HTTP security headers, phòng chống SSRF/XSS/CSRF, kiểm thử xâm nhập và ứng phó sự cố thực chiến.",
    tone: "terminal",
  },
  {
    slug: "infrastructure",
    name: "Hạ tầng",
    shortLabel: "Infra",
    promptPrefix: "infra://",
    description:
      "Linux production, systemd, Docker/Kubernetes, CI/CD, quan sát hệ thống, sao lưu và tối ưu chi phí vận hành.",
    tone: "infra",
  },
  {
    slug: "networking",
    name: "Mạng",
    shortLabel: "Net",
    promptPrefix: "net://",
    description:
      "WireGuard VPN, BGP/định tuyến, DNS, TLS 1.3, reverse proxy, cân bằng tải và gỡ lỗi gói tin tầng thấp.",
    tone: "infra",
  },
  {
    slug: "web",
    name: "Website",
    shortLabel: "Web",
    promptPrefix: "web://",
    description:
      "Chiến lược edge caching, HTTP/2 & HTTP/3, Core Web Vitals, SEO kỹ thuật và tối ưu tốc độ tải trang.",
    tone: "terminal",
  },
  {
    slug: "frameworks",
    name: "Frameworks",
    shortLabel: "FW",
    promptPrefix: "fw://",
    description:
      "Kiến trúc SSR, Islands, SPA, benchmark hiệu năng runtime và lựa chọn stack bền vững cho ứng dụng web.",
    tone: "infra",
  },
];

export const THREAD_KINDS: Array<{
  id: ThreadKind;
  label: string;
  description: string;
}> = [
  {
    id: "qa",
    label: "Hỏi đáp",
    description:
      "Đặt câu hỏi kỹ thuật cụ thể kèm cấu hình, log hoặc lỗi để nhận lời giải từ cộng đồng.",
  },
  {
    id: "discussion",
    label: "Thảo luận",
    description:
      "Trao đổi kiến trúc, trade-off công nghệ và kinh nghiệm vận hành thực tế.",
  },
  {
    id: "writeup",
    label: "Writeup",
    description:
      "Phân tích sâu một sự cố, bài lab bảo mật hoặc quá trình tối ưu hệ thống.",
  },
  {
    id: "showcase",
    label: "Showcase",
    description:
      "Chia sẻ công cụ, script tự động hóa, cấu hình mẫu hoặc dự án vừa triển khai.",
  },
];

export function getCategory(slug?: string): CategoryMeta | undefined {
  if (!slug) return undefined;
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return undefined;
  return CATEGORIES.find((category) => category.slug === normalized);
}

export function getThreadKind(
  id?: string,
): { id: ThreadKind; label: string; description: string } | undefined {
  if (!id) return undefined;
  const normalized = id.trim().toLowerCase();
  if (!normalized) return undefined;
  return THREAD_KINDS.find((kind) => kind.id === normalized);
}

export function parseTags(raw?: string): string[] {
  if (!raw) return [];
  const tags: string[] = [];

  for (const part of raw.split(",")) {
    const tag = part.trim().toLowerCase();
    if (!tag || tags.includes(tag)) continue;
    tags.push(tag);
    if (tags.length >= 6) break;
  }

  return tags;
}

export function isPositiveDigits(value: string): boolean {
  if (value.length === 0) return false;
  for (let i = 0; i < value.length; i += 1) {
    const ch = value.charAt(i);
    if (ch < "0" || ch > "9") return false;
  }
  return true;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function formatEpochMs(ms: number): string {
  const days = Math.floor(ms / 86400000);
  const z = days + 719468;
  const era = Math.floor((z >= 0 ? z : z - 146096) / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor(
    (doe -
      Math.floor(doe / 1460) +
      Math.floor(doe / 36524) -
      Math.floor(doe / 146096)) /
      365,
  );
  const y = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp + (mp < 10 ? 3 : -9);
  const year = y + (m <= 2 ? 1 : 0);
  return `${pad2(d)}/${pad2(m)}/${year}`;
}

export function formatDateVi(value?: string | number | null): string {
  if (value === null || value === undefined || value === "") return "";

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return "";
    const parts = trimmed.slice(0, 10).split("-");
    if (parts.length !== 3) return "";
    const yearStr = parts[0] ?? "";
    const monthStr = parts[1] ?? "";
    const dayStr = parts[2] ?? "";
    if (
      !isPositiveDigits(yearStr) ||
      !isPositiveDigits(monthStr) ||
      !isPositiveDigits(dayStr)
    ) {
      return "";
    }
    const year = Number(yearStr);
    const month = Number(monthStr);
    const day = Number(dayStr);
    if (
      Math.floor(year) !== year ||
      year < 1970 ||
      Math.floor(month) !== month ||
      month < 1 ||
      month > 12 ||
      Math.floor(day) !== day ||
      day < 1 ||
      day > 31
    ) {
      return "";
    }
    return `${pad2(day)}/${pad2(month)}/${year}`;
  }

  if (typeof value === "number") {
    if (value !== value || value <= 0) return "";
    return formatEpochMs(value);
  }

  return "";
}

export function parseDateSortKey(value?: string | number | null): number {
  if (value === null || value === undefined || value === "") return 0;

  if (typeof value === "number") {
    return value !== value ? 0 : value;
  }

  const trimmed = value.trim();
  if (!trimmed) return 0;

  const dateParts = trimmed.slice(0, 10).split("-");
  if (dateParts.length !== 3) return 0;

  const yearStr = dateParts[0] ?? "";
  const monthStr = dateParts[1] ?? "";
  const dayStr = dateParts[2] ?? "";
  if (
    !isPositiveDigits(yearStr) ||
    !isPositiveDigits(monthStr) ||
    !isPositiveDigits(dayStr)
  ) {
    return 0;
  }

  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (
    Math.floor(year) !== year ||
    year < 1970 ||
    Math.floor(month) !== month ||
    month < 1 ||
    month > 12 ||
    Math.floor(day) !== day ||
    day < 1 ||
    day > 31
  ) {
    return 0;
  }

  let hour = 0;
  let minute = 0;
  let second = 0;

  if (trimmed.length >= 19) {
    const timeParts = trimmed.slice(11, 19).split(":");
    if (timeParts.length === 3) {
      const hourStr = timeParts[0] ?? "";
      const minuteStr = timeParts[1] ?? "";
      const secondStr = timeParts[2] ?? "";
      if (
        isPositiveDigits(hourStr) &&
        isPositiveDigits(minuteStr) &&
        isPositiveDigits(secondStr)
      ) {
        const h = Number(hourStr);
        const m = Number(minuteStr);
        const s = Number(secondStr);
        if (h <= 23 && m <= 59 && s <= 59) {
          hour = h;
          minute = m;
          second = s;
        }
      }
    }
  }

  return (
    year * 10000000000 +
    month * 100000000 +
    day * 1000000 +
    hour * 10000 +
    minute * 100 +
    second
  );
}

export function compactExcerpt(text: string, maxLen: number = 160): string {
  if (!text) return "";
  let out = "";
  let prevSpace = true;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charAt(i);
    const isSpace = ch === " " || ch === "\r" || ch === "\n" || ch === "\t";
    if (isSpace) {
      if (!prevSpace) {
        out += " ";
        prevSpace = true;
      }
    } else {
      out += ch;
      prevSpace = false;
    }
  }

  const clean = out.trim();
  if (clean.length <= maxLen) return clean;
  if (maxLen <= 1) return "…";
  return `${clean.slice(0, maxLen - 1).trim()}…`;
}
