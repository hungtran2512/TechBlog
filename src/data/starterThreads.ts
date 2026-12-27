import type { CategorySlug, ThreadKind } from "../lib/taxonomy";

export interface StarterReply {
  id: string;
  authorName: string;
  authorRole?: string;
  createdAt: string;
  body: string;
  isAccepted?: boolean;
}

export interface StarterThread {
  slug: string;
  title: string;
  category: CategorySlug;
  kind: ThreadKind;
  tags: string[];
  authorName: string;
  authorRole?: string;
  createdAt: string;
  status: "open" | "solved";
  voteCount: number;
  body: string;
  codeSnippet?: { title: string; language: string; content: string };
  replies: StarterReply[];
}

export const STARTER_THREADS: StarterThread[] = [
  {
    slug: "nginx-csp-chan-inline-style-sau-khi-bat-nonce",
    title: "Bật CSP chặt trên Nginx nhưng thư viện highlight code bị chặn inline style?",
    category: "security",
    kind: "qa",
    tags: ["nginx", "csp", "nonce", "xss"],
    authorName: "minh_secops",
    authorRole: "Security Engineer",
    createdAt: "2026-12-19",
    status: "solved",
    voteCount: 24,
    body:
      "Mình vừa áp dụng Content-Security-Policy chặt theo playbook cho blog chạy sau Nginx. Sau khi bật enforce thì toàn bộ script đã chạy tốt nhờ nonce, nhưng component syntax highlighting và một số biểu đồ SVG lại mất màu do bị trình duyệt chặn inline style. Nếu không muốn mở lại 'unsafe-inline' cho style-src thì anh em thường xử lý thế nào?",
    codeSnippet: {
      title: "Header CSP hiện tại đang gây lỗi mất màu",
      language: "nginx",
      content: [
        "add_header Content-Security-Policy \"default-src 'self'; script-src 'self' 'nonce-$request_id'; style-src 'self' 'nonce-$request_id'; img-src 'self' data:;\" always;",
      ].join("\n"),
    },
    replies: [
      {
        id: "r-csp-1",
        authorName: "hungsysadmin",
        authorRole: "Author",
        createdAt: "2026-12-19",
        isAccepted: true,
        body:
          "Nguyên nhân là nhiều thư viện render CSS bằng thuộc tính style=\"...\" trực tiếp trên thẻ HTML (style attribute). Nonce chỉ áp dụng được cho thẻ <style nonce=\"...\">, không áp dụng cho inline style attribute. Cách sạch nhất là chuyển syntax highlighter sang xuất class CSS tĩnh rồi build ra stylesheet riêng ở 'self'. Nếu bắt buộc phải hỗ trợ style attribute từ một thư viện cụ thể, hãy tách riêng style-src-elem 'self' (chặn thẻ <style> tiêm vào) và cân nhắc hash cụ thể hoặc phạm vi nhỏ ở style-src-attr thay vì mở 'unsafe-inline' trên toàn bộ style-src.",
      },
      {
        id: "r-csp-2",
        authorName: "thao_fe",
        authorRole: "Frontend Lead",
        createdAt: "2026-12-20",
        body:
          "Bổ sung thêm mẹo nhỏ: nếu bạn dùng biến CSS tùy biến cho chiều rộng progress bar thì đừng dùng style=\"width: 40%\" sinh động từ template không kiểm soát; hãy map sang data-attribute hoặc class bậc thang sẵn có trong CSS để CSP giữ được chặt mà code vẫn gọn.",
      },
      {
        id: "r-csp-3",
        authorName: "minh_secops",
        authorRole: "Security Engineer",
        createdAt: "2026-12-20",
        body:
          "Chuẩn luôn bác, mình đã chuyển theme code block sang class tĩnh và đặt style-src 'self' hoàn toàn. Console sạch bóng vi phạm rồi, cảm ơn mọi người!",
      },
    ],
  },
  {
    slug: "wireguard-ket-noi-duoc-nhung-curl-https-bi-treo",
    title: "WireGuard bắt tay thành công, ping thông nhưng curl HTTPS qua tunnel treo cứng",
    category: "networking",
    kind: "qa",
    tags: ["wireguard", "mtu", "mss-clamping", "pppoe"],
    authorName: "nam_neteng",
    authorRole: "Network Engineer",
    createdAt: "2026-12-12",
    status: "solved",
    voteCount: 19,
    body:
      "Mình dựng WireGuard nối văn phòng (đường PPPoE Viettel) lên VPS đặt server staging. Chạy `wg show` thấy latest handshake mới vài giây trước, ping nội bộ 10.77.0.1 tốt, SSH vào gõ lệnh ngắn bình thường nhưng hễ chạy `apt update` hoặc `curl https://...` là đứng im cho tới timeout. Đã thử hạ MTU xuống 1420 nhưng vẫn bị.",
    codeSnippet: {
      title: "Kết quả kiểm tra interface wg0 trên router văn phòng",
      language: "bash",
      content: [
        "$ ip link show wg0",
        "4: wg0: <POINTOPOINT,NOARP,UP,LOWER_UP> mtu 1420 qdisc noqueue state UNKNOWN",
        "$ ping -c 2 -s 1400 10.77.0.1",
        "2 packets transmitted, 0 received, 100% packet loss",
      ].join("\n"),
    },
    replies: [
      {
        id: "r-wg-1",
        authorName: "khoa_infra",
        authorRole: "SRE",
        createdAt: "2026-12-12",
        isAccepted: true,
        body:
          "Đường PPPoE có MTU tối đa 1492, không phải 1500. Nếu kết nối đi qua IPv6 hoặc thêm header VLAN nhà mạng thì MTU 1420 trên wg0 chắc chắn làm vỡ gói lớn khi gặp ICMP bị drop dọc đường. Bạn hạ MTU ở cả hai đầu xuống 1380 (hoặc 1360 để test nhanh), sau đó thêm rule TCP MSS clamping trên gateway VPN bằng nftables: `oifname \"wg0\" tcp flags syn / syn,rst tcp option maxseg size set rt mtu`. Chắc chắn `apt update` và TLS handshake sẽ chạy vèo vèo.",
      },
      {
        id: "r-wg-2",
        authorName: "hungsysadmin",
        authorRole: "Author",
        createdAt: "2026-12-13",
        body:
          "Nhớ kẹp luôn chiều `iifname \"wg0\"` cho đủ cả gói SYN đi và về nữa nhé, và kiểm tra lại xem trên VPS đã bật `net.ipv4.ip_forward = 1` nếu có routing qua subnet LAN phía sau.",
      },
      {
        id: "r-wg-3",
        authorName: "nam_neteng",
        authorRole: "Network Engineer",
        createdAt: "2026-12-13",
        body:
          "Hạ MTU hai đầu xuống 1380 kèm clamping hai chiều xong thì hết hẳn bệnh treo TLS. Cảm ơn hai bác rất nhiều!",
      },
    ],
  },
  {
    slug: "rootless-docker-khong-bind-duoc-port-443",
    title: "Chạy Rootless Docker bị lỗi permission denied khi bind cổng 80/443",
    category: "infrastructure",
    kind: "qa",
    tags: ["rootless-docker", "linux", "systemd", "ports"],
    authorName: "tuan_devops",
    authorRole: "Platform Engineer",
    createdAt: "2026-11-30",
    status: "solved",
    voteCount: 16,
    body:
      "Team mình đang migrate cụm microservices sang Rootless Docker trên Ubuntu 24.04. Container ứng dụng chạy rất mượt ở cổng 8080 nhưng riêng container reverse proxy khi map `-p 443:443` thì báo `bind: permission denied`. Nên cấp capability `cap_net_bind_service` hay đổi kiến trúc?",
    replies: [
      {
        id: "r-rd-1",
        authorName: "hungsysadmin",
        authorRole: "Author",
        createdAt: "2026-11-30",
        isAccepted: true,
        body:
          "Không nên gắn `cap_net_bind_service` rộng cho binary `rootlesskit` nếu không thực sự bắt buộc, vì nó làm tăng quyền không cần thiết cho mọi container. Với production, phương án sạch và dễ bảo trì nhất là chạy Nginx/Caddy làm reverse proxy trực tiếp ở host (nhận 80/443) rồi `proxy_pass` về `127.0.0.1:8080` của Rootless Docker. Nếu vẫn muốn toàn bộ nằm trong rootless user, bạn có thể hạ sysctl `net.ipv4.ip_unprivileged_port_start=80` (tác động toàn host nên cần cân nhắc kỹ nếu máy chủ có nhiều user).",
      },
      {
        id: "r-rd-2",
        authorName: "duy_linux",
        authorRole: "Sysadmin",
        createdAt: "2026-12-01",
        body:
          "Cách để reverse proxy ở host còn tiện thêm khoản quản lý chứng chỉ TLS tập trung bằng certbot/systemd timer và giữ được log IP thật của client mà không phải cấu hình PROXY protocol lòng vòng.",
      },
    ],
  },
  {
    slug: "thiet-ke-cache-control-cho-trang-bai-viet-co-khung-binh-luan",
    title: "Thiết kế Cache-Control thế nào cho trang bài viết tĩnh có khung bình luận cập nhật liên tục?",
    category: "web",
    kind: "discussion",
    tags: ["edge-caching", "cache-control", "stale-while-revalidate"],
    authorName: "linh_backend",
    authorRole: "Backend Engineer",
    createdAt: "2026-12-05",
    status: "open",
    voteCount: 14,
    body:
      "Site của mình là blog kỹ thuật đọc nhiều nhưng dưới mỗi bài viết lại có khung bình luận và nút upvote thay đổi khá thường xuyên. Nếu đặt `s-maxage=3600` cho HTML bài viết thì người vừa gửi bình luận reload lại không thấy comment của mình. Mọi người đang giải quyết bài toán này theo hướng nào?",
    replies: [
      {
        id: "r-cc-1",
        authorName: "quang_webperf",
        authorRole: "Web Perf Engineer",
        createdAt: "2026-12-05",
        body:
          "Cách ổn nhất là tách riêng độ tươi của nội dung chính và vùng động: HTML bài viết giữ `s-maxage=3600, stale-while-revalidate=600` kèm purge theo tag ngay khi author sửa bài. Còn danh sách bình luận mới nhất hoặc trạng thái đã upvote hay chưa thì gọi một API nhẹ trả JSON với `Cache-Control: private, no-store` (hoặc render phần bình luận cũ trong HTML, rồi island client cập nhật phần mới nhất).",
      },
      {
        id: "r-cc-2",
        authorName: "hungsysadmin",
        authorRole: "Author",
        createdAt: "2026-12-06",
        body:
          "Nếu dùng chung SSR nguyên trang không tách API, bạn có thể giữ `s-maxage=60, stale-while-revalidate=120` làm ngưỡng thỏa hiệp. Với site tải trung bình, 60 giây vẫn cắt được hơn 95% traffic xuống origin mà người đọc chỉ thấy độ trễ rất nhỏ.",
      },
    ],
  },
  {
    slug: "chuyen-tu-spa-sang-ssr-islands-nen-giu-state-o-dau",
    title: "Di chuyển từ SPA thuần sang SSR + Islands thì nên giữ filter/search state ở đâu?",
    category: "frameworks",
    kind: "discussion",
    tags: ["ssr", "islands-architecture", "url-state"],
    authorName: "anh_fullstack",
    authorRole: "Fullstack Dev",
    createdAt: "2026-11-22",
    status: "open",
    voteCount: 11,
    body:
      "Team mình đang chuyển trang danh mục bài viết và diễn đàn từ SPA thuần sang SSR + Islands để cải thiện LCP trên mobile. Trước đây toàn bộ bộ lọc (chuyên mục, tag, sort, từ khóa) nằm trong store client. Khi chuyển sang kiến trúc nhiều island rời rạc thì nên dùng URL query params hay một store nhẹ chia sẻ giữa các island?",
    replies: [
      {
        id: "r-isl-1",
        authorName: "phat_arch",
        authorRole: "Tech Lead",
        createdAt: "2026-11-23",
        body:
          "Đưa toàn bộ filter/search/sort lên URL query params (`?cat=security&q=nginx&sort=top`) là giải pháp gọn nhất. Vừa bookmark/share được link, vừa để trình duyệt Back/Forward hoạt động tự nhiên, lại giúp server render thẳng danh sách đúng ngay lần tải đầu mà không cần store client phức tạp.",
      },
      {
        id: "r-isl-2",
        authorName: "thao_fe",
        authorRole: "Frontend Lead",
        createdAt: "2026-11-23",
        body:
          "Đồng ý với hướng URL state cho mọi bộ lọc dữ liệu. Chỉ giữ state cục bộ trong từng island cho những thứ tạm thời như đang mở modal, đang focus ô gợi ý hoặc bản nháp comment chưa gửi.",
      },
    ],
  },
  {
    slug: "writeup-chan-ssrf-qua-pdf-generator-bang-egress-allowlist",
    title: "[Writeup] Cách team mình bịt SSRF trên dịch vụ xuất PDF bằng egress allowlist và sandbox",
    category: "security",
    kind: "writeup",
    tags: ["ssrf", "egress-firewall", "cloud-security", "writeup"],
    authorName: "vy_appsec",
    authorRole: "AppSec Engineer",
    createdAt: "2026-11-18",
    status: "open",
    voteCount: 21,
    body:
      "Chia sẻ nhanh một bài học tuần rồi: dịch vụ xuất báo cáo PDF chạy headless browser vô tình render HTML do user nhập vào và có thể gọi sang endpoint nội bộ. Ngoài việc bật bắt buộc IMDSv2, team đã cô lập worker xuất PDF vào namespace mạng riêng không có route ra mạng private và chỉ cho tải asset tĩnh từ S3 bucket qua domain allowlist. Anh em còn lớp kiểm soát nào hay cho headless renderer không?",
    codeSnippet: {
      title: "Chính sách egress tối thiểu cho PDF worker",
      language: "nftables",
      content: [
        "table inet pdf_worker_egress {",
        "  chain output {",
        "    type filter hook output priority filter; policy drop;",
        "    oifname \"lo\" accept",
        "    ct state established,related accept",
        "    ip daddr { 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 169.254.0.0/16 } counter drop",
        "    udp dport 53 ip daddr 10.20.0.2 accept",
        "    tcp dport 443 ip daddr @cdn_assets_allowlist accept",
        "  }",
        "}",
      ].join("\n"),
    },
    replies: [
      {
        id: "r-pdf-1",
        authorName: "hungsysadmin",
        authorRole: "Author",
        createdAt: "2026-11-18",
        body:
          "Policy mặc định `drop` ở output chain như vậy là rất bài bản rồi. Nếu thêm được bước kiểm tra: tắt hoàn toàn JavaScript trong renderer nếu template PDF không cần, gắn thêm `file://` blocker (tránh đọc `/etc/passwd` cục bộ qua iframe/img) và giới hạn bộ nhớ + thời gian sống của từng process bằng cgroup để chống HTML bomb.",
      },
      {
        id: "r-pdf-2",
        authorName: "minh_secops",
        authorRole: "Security Engineer",
        createdAt: "2026-11-19",
        body:
          "Bổ sung nhỏ: đừng quên log các gói bị drop ở cuối chain (có rate limit `limit rate 5/second`) để khi phát hiện attempt SSRF vào dải 169.254/16 còn bắn alert về Slack kịp thời.",
      },
    ],
  },
];

export function getStarterThreadBySlug(slug: string): StarterThread | undefined {
  return STARTER_THREADS.find((thread) => thread.slug === slug);
}

export function searchStarterThreads(
  query: string,
  category?: string
): StarterThread[] {
  const cat = category ? category.trim().toLowerCase() : "";
  const base =
    cat && cat !== "all"
      ? STARTER_THREADS.filter((thread) => thread.category === cat)
      : STARTER_THREADS;

  const q = query.trim().toLowerCase();
  if (!q) return [...base];

  return base.filter((thread) => {
    if (thread.title.toLowerCase().includes(q)) return true;
    if (thread.body.toLowerCase().includes(q)) return true;
    if (thread.category.toLowerCase().includes(q)) return true;
    if (thread.tags.some((tag) => tag.toLowerCase().includes(q))) return true;
    return false;
  });
}
