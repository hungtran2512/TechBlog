import type { CategorySlug } from "../lib/taxonomy";

export interface ArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  code?: { title: string; language: string; content: string };
  callout?: { kind: "security" | "warning" | "tip"; title: string; body: string };
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: CategorySlug;
  format: "Deep-Dive" | "Writeup" | "Playbook" | "Benchmark";
  tags: string[];
  publishedAt: string;
  readMinutes: number;
  author: string;
  featured?: boolean;
  sections: ArticleSection[];
}

export const ARTICLES: Article[] = [
  {
    slug: "hardening-nginx-csp-header-production",
    title: "Hardening Nginx với CSP, HSTS, TLS 1.3 và Rate Limiting trên Production",
    excerpt:
      "Playbook triển khai HTTP security headers, cấu hình TLS 1.3 chuẩn hiện đại, giới hạn tần suất request theo tầng và quy trình rollout CSP không làm vỡ giao diện production.",
    category: "security",
    format: "Playbook",
    tags: ["nginx", "csp", "tls-1-3", "hsts", "rate-limiting"],
    publishedAt: "2026-12-18",
    readMinutes: 12,
    author: "hungsysadmin",
    featured: true,
    sections: [
      {
        id: "thiet-ke-csp-thuc-te",
        heading: "Thiết kế Content-Security-Policy chặt chẽ với chế độ Report-Only",
        paragraphs: [
          "Lỗi phổ biến nhất khi bật CSP trên production là sao chép nguyên xi một policy cứng từ blog rồi áp dụng thẳng vào header chặn. Kết quả là script phân tích, font tự host hoặc inline script hợp lệ bị trình duyệt chặn đồng loạt, buộc đội vận hành phải nới lỏng lại bằng 'unsafe-inline' và 'unsafe-eval'.",
          "Cách triển khai an toàn là bắt đầu với Content-Security-Policy-Report-Only trong 7 ngày, thu thập toàn bộ vi phạm qua endpoint report-to để rà soát từng nguồn thực sự cần thiết. Khi dữ liệu đã sạch, hãy chuyển sang header enforce và giữ mặc định default-src 'none' hoặc 'self' làm chốt chặn cuối.",
        ],
        bullets: [
          "Đặt object-src 'none', base-uri 'self' và frame-ancestors 'none' ngay từ ngày đầu vì hầu hết ứng dụng web hiện đại không cần plugin hay nhúng iframe chéo origin.",
          "Loại bỏ 'unsafe-eval' hoàn toàn; với inline script cần thiết, dùng SHA-256 hash hoặc nonce sinh mới theo từng request.",
          "Tách riêng policy cho trang quản trị và trang đọc công khai để tránh một plugin analytics làm rộng bề mặt tấn công toàn hệ thống.",
        ],
        code: {
          title: "/etc/nginx/snippets/security-headers.conf",
          language: "nginx",
          content: [
            "add_header X-Content-Type-Options \"nosniff\" always;",
            "add_header Referrer-Policy \"strict-origin-when-cross-origin\" always;",
            "add_header Permissions-Policy \"camera=(), microphone=(), geolocation=()\" always;",
            "add_header Strict-Transport-Security \"max-age=31536000; includeSubDomains; preload\" always;",
            "add_header Content-Security-Policy \"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests\" always;",
          ].join("\n"),
        },
        callout: {
          kind: "warning",
          title: "Lưu ý cơ chế kế thừa add_header trong Nginx",
          body: "Nếu bạn khai báo dù chỉ một add_header bên trong block location, toàn bộ add_header ở block server sẽ bị Nginx ghi đè và biến mất. Luôn include lại file security-headers.conf trong mọi location có thêm header riêng như Cache-Control.",
        },
      },
      {
        id: "tls-1-3-va-hsts",
        heading: "Cấu hình TLS 1.3, tắt giao thức cũ và triển khai HSTS an toàn",
        paragraphs: [
          "Trên các hệ thống Nginx phục vụ người dùng hiện đại, việc chỉ giữ lại TLSv1.2 và TLSv1.3 vừa loại bỏ toàn bộ lỗ hổng từ SSLv3/TLS 1.0/1.1, vừa giảm độ trễ bắt tay xuống còn 1-RTT. Với TLS 1.3, bạn không cần chỉnh danh sách cipher quá cầu kỳ vì OpenSSL tự ưu tiên các AEAD suite như TLS_AES_256_GCM_SHA384 và TLS_CHACHA20_POLY1305_SHA256.",
          "Trước khi bật includeSubDomains và preload cho HSTS, hãy chắc chắn mọi subdomain nội bộ lẫn marketing đều đã chạy HTTPS ổn định. Đặt max-age thấp (300 giây) khi thử nghiệm, sau đó nâng lên 86400 rồi mới chốt 31536000 để tránh khóa trình duyệt người dùng vào một subdomain chưa có chứng chỉ.",
        ],
        bullets: [
          "Ưu tiên chứng chỉ ECDSA (secp256r1) cho tốc độ bắt tay nhanh và tải CPU thấp hơn RSA 2048/4096.",
          "Tắt ssl_session_tickets nếu không có quy trình xoay khóa ticket key tự động để bảo toàn Perfect Forward Secrecy.",
          "Ẩn thông tin phiên bản máy chủ bằng server_tokens off trên block http.",
        ],
        code: {
          title: "/etc/nginx/snippets/tls-hardening.conf",
          language: "nginx",
          content: [
            "server_tokens off;",
            "ssl_protocols TLSv1.2 TLSv1.3;",
            "ssl_prefer_server_ciphers off;",
            "ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305;",
            "ssl_session_cache shared:TLS:10m;",
            "ssl_session_timeout 1d;",
            "ssl_session_tickets off;",
            "ssl_stapling on;",
            "ssl_stapling_verify on;",
            "resolver 1.1.1.1 9.9.9.9 valid=300s;",
            "resolver_timeout 5s;",
          ].join("\n"),
        },
      },
      {
        id: "rate-limiting-limit-req",
        heading: "Chống flood và brute-force bằng limit_req_zone và limit_conn",
        paragraphs: [
          "Rate limiting ở Nginx không thay thế được WAF hay DDoS scrubbing tại biên, nhưng lại cực kỳ hiệu quả để bảo vệ backend khỏi bot quét form đăng nhập, spam tìm kiếm và scraper lấy dữ liệu liên tục. Chia vùng giới hạn theo đặc tính endpoint giúp bạn siết chặt API nhạy cảm mà không làm gián đoạn khách đọc bài bình thường.",
          "Đặt limit_req_status 429 và limit_conn_status 429 để client tuân thủ tiêu chuẩn HTTP biết cách backoff, thay vì mã 503 dễ khiến hệ thống monitoring nhầm là upstream chết. Khi đứng sau reverse proxy hoặc CDN, hãy cấu hình set_real_ip_from chặt chẽ để không giới hạn nhầm IP của proxy.",
        ],
        code: {
          title: "/etc/nginx/conf.d/rate-limit.conf",
          language: "nginx",
          content: [
            "limit_req_zone $binary_remote_addr zone=general_rl:10m rate=12r/s;",
            "limit_req_zone $binary_remote_addr zone=auth_rl:10m rate=5r/m;",
            "limit_conn_zone $binary_remote_addr zone=conn_per_ip:10m;",
            "limit_req_status 429;",
            "limit_conn_status 429;",
            "",
            "location / {",
            "    limit_req zone=general_rl burst=24 nodelay;",
            "    limit_conn conn_per_ip 30;",
            "    include /etc/nginx/snippets/security-headers.conf;",
            "    proxy_pass http://app_upstream;",
            "}",
            "",
            "location ~ ^/(login|api/auth|forum/new) {",
            "    limit_req zone=auth_rl burst=5 nodelay;",
            "    include /etc/nginx/snippets/security-headers.conf;",
            "    proxy_pass http://app_upstream;",
            "}",
          ].join("\n"),
        },
        callout: {
          kind: "security",
          title: "Tránh tin tưởng X-Forwarded-For bừa bãi",
          body: "Chỉ bật real_ip_header CF-Connecting-IP hoặc X-Forwarded-For kèm danh sách set_real_ip_from chính xác của load balancer/CDN. Nếu thiếu, kẻ tấn công có thể giả mạo header để vượt qua toàn bộ rate limit.",
        },
      },
      {
        id: "kiem-tra-va-rollout",
        heading: "Kiểm thử cấu hình, reload zero-downtime và giám sát vi phạm",
        paragraphs: [
          "Mọi thay đổi Nginx trên production đều phải qua kiểm tra cú pháp trước khi reload. Sau khi nạp cấu hình mới, kiểm chứng header trên cả trang chủ, trang tĩnh, trang 404 và endpoint redirect 301 vì tham số always trong add_header rất dễ bị quên ở một vài virtual host.",
          "Theo dõi đồng thời tỷ lệ mã 429 trong access log và log vi phạm CSP trong 48 giờ đầu để tinh chỉnh burst và danh sách nguồn trước khi đóng ticket triển khai.",
        ],
        bullets: [
          "Kiểm tra nhanh cú pháp và đường dẫn SSL bằng nginx -t trước mỗi lần reload.",
          "Xác minh TLS 1.3 handshake và cipher negotiation bằng openssl s_client.",
          "Cảnh báo khi tỷ lệ HTTP 429 vượt quá 2% tổng request trong cửa sổ 5 phút.",
        ],
        code: {
          title: "Kiểm tra header và TLS sau khi rollout",
          language: "bash",
          content: [
            "sudo nginx -t && sudo systemctl reload nginx",
            "curl -sSI https://techblog.example.com/ | grep -iE \"strict-transport|content-security|x-content-type|permissions-policy|server\"",
            "curl -sSI https://techblog.example.com/khong-ton-tai | grep -iE \"HTTP/|content-security\"",
            "openssl s_client -connect techblog.example.com:443 -tls1_3 -brief </dev/null",
          ].join("\n"),
        },
        callout: {
          kind: "tip",
          title: "Tách test trên staging với cùng bộ header",
          body: "Duy trì một bộ smoke test Playwright hoặc curl đơn giản trong CI để fail build ngay khi header CSP/HSTS bị thiếu trên route trọng yếu sau refactor Nginx.",
        },
      },
    ],
  },
  {
    slug: "chan-cloud-ssrf-va-bat-buoc-imdsv2",
    title: "Chặn Cloud SSRF thực chiến: bắt buộc IMDSv2 và siết Egress Firewall",
    excerpt:
      "Phân tích chuỗi khai thác SSRF nhắm vào Instance Metadata Service trên cloud, cách ép buộc IMDSv2 toàn fleet, giới hạn hop-limit và dựng hàng rào nftables egress ở tầng host.",
    category: "security",
    format: "Writeup",
    tags: ["ssrf", "imdsv2", "aws", "egress-firewall", "cloud-security"],
    publishedAt: "2026-12-09",
    readMinutes: 10,
    author: "hungsysadmin",
    sections: [
      {
        id: "co-che-khai-thac-imds",
        heading: "Vì sao SSRF kết hợp IMDSv1 dẫn đến lộ IAM credential tức thì",
        paragraphs: [
          "Một tính năng tưởng chừng vô hại như tải ảnh đại diện từ URL, kiểm tra webhook hoặc xuất PDF từ HTML đều có thể trở thành điểm vào SSRF. Khi ứng dụng chạy trên máy ảo cloud vẫn bật IMDSv1, chỉ một lệnh GET đơn giản tới http://169.254.169.254/latest/meta-data/iam/security-credentials/ là đủ để lấy toàn bộ temporary access key của IAM role gắn với host.",
          "IMDSv2 khắc phục đúng điểm mù này bằng mô hình phiên: client bắt buộc gửi PUT request kèm header X-aws-ec2-metadata-token-ttl-seconds để xin session token, rồi mới đính token đó vào GET request tiếp theo. Hầu hết lỗ hổng SSRF chỉ cho phép gửi GET tùy ý mà không kiểm soát được HTTP method hay custom header.",
        ],
        bullets: [
          "Không dựa vào regex chặn chuỗi \"169.254.169.254\" vì kẻ tấn công dễ dàng bypass bằng dạng thập phân (2852039166), hex (0xa9fea9fe), IPv6 mapped (::ffff:169.254.169.254) hoặc DNS rebinding.",
          "Tuân thủ nguyên tắc least privilege cho instance profile: nếu máy chủ không cần ghi S3 hoặc đọc Secrets Manager toàn vùng, thu hồi ngay quyền wildcard.",
          "Ghi log mọi request bất thường tới endpoint proxy/fetch nội bộ để truy vết sớm các mẫu thử IP private.",
        ],
        callout: {
          kind: "security",
          title: "Cạm bẫy HttpPutResponseHopLimit trong container",
          body: "Nếu ứng dụng chạy trong container qua bridge network (veth + NAT), gói PUT lấy token IMDSv2 sẽ bị giảm TTL khi đi qua router ảo của host. Để hop-limit là 1 sẽ chặn luôn container gọi thẳng IMDS từ mạng bridge — đây chính là cấu hình nên dùng khi bạn chỉ cấp credential qua Pod Identity hoặc workload identity riêng thay vì chia sẻ host role.",
        },
      },
      {
        id: "ep-buoc-imdsv2-toan-fleet",
        heading: "Ép buộc IMDSv2 trên máy chủ hiện hữu và Launch Template",
        paragraphs: [
          "Với các hạ tầng AWS đã chạy lâu năm, cách an toàn nhất để tắt IMDSv1 là rà soát metric MetadataNoToken trên CloudWatch để tìm những daemon cũ (ví dụ agent giám sát hoặc SDK lỗi thời) còn gọi v1. Sau khi nâng cấp hết SDK, chuyển HttpTokens sang required cho toàn bộ instance và khóa mặc định trong Launch Template/Terraform.",
          "Ở cấp độ tổ chức, gắn Service Control Policy (SCP) chặn việc khởi chạy instance mới có cấu hình httpTokens = optional để ngăn tái phát do copy nhầm manifest cũ.",
        ],
        code: {
          title: "Bật bắt buộc IMDSv2 và đặt hop-limit = 1",
          language: "bash",
          content: [
            "aws ec2 modify-instance-metadata-options \\",
            "  --instance-id i-0123456789abcdef0 \\",
            "  --http-tokens required \\",
            "  --http-endpoint enabled \\",
            "  --http-put-response-hop-limit 1",
            "",
            "# Kiểm chứng từ bên trong instance: GET không có token phải trả 401",
            "curl -i --max-time 2 http://169.254.169.254/latest/meta-data/",
            "",
            "# Cấp token IMDSv2 hợp lệ",
            "TOKEN=$(curl -sS -X PUT \"http://169.254.169.254/latest/api/token\" \\",
            "  -H \"X-aws-ec2-metadata-token-ttl-seconds: 21600\")",
            "curl -sS -H \"X-aws-ec2-metadata-token: $TOKEN\" \\",
            "  http://169.254.169.254/latest/meta-data/instance-id",
          ].join("\n"),
        },
      },
      {
        id: "egress-firewall-metadata",
        heading: "Chặn dải link-local 169.254.169.254 bằng nftables ở tầng host",
        paragraphs: [
          "Kể cả khi đã ép IMDSv2, việc cho phép user của tiến trình web (ví dụ www-data hoặc container user) gọi tới dịch vụ metadata vẫn mở rộng rủi ro nếu xuất hiện RCE hoặc lỗ hổng cho phép chèn header. Egress firewall tại host với nftables giúp chặn chính xác theo UID hệ điều hành hoặc giao diện mạng container.",
          "Nhớ đồng thời chặn cả địa chỉ IPv6 metadata (fd00:ec2::254 trên AWS) nếu instance bật dual-stack để không sót đường vòng.",
        ],
        code: {
          title: "/etc/nftables.d/block-imds.nft",
          language: "nftables",
          content: [
            "table inet egress_guard {",
            "  chain output {",
            "    type filter hook output priority filter; policy accept;",
            "    ip daddr 169.254.169.254 meta skuid != { 0, \"cloud-agent\" } counter reject with icmpx type admin-prohibited",
            "    ip6 daddr fd00:ec2::254 meta skuid != { 0, \"cloud-agent\" } counter reject with icmpx type admin-prohibited",
            "  }",
            "",
            "  chain forward {",
            "    type filter hook forward priority filter; policy accept;",
            "    ip daddr 169.254.169.254 counter drop",
            "    ip6 daddr fd00:ec2::254 counter drop",
            "  }",
            "}",
          ].join("\n"),
        },
        callout: {
          kind: "warning",
          title: "Kiểm tra ảnh hưởng tới agent nội bộ",
          body: "Trước khi áp dụng rule reject cho mọi UID khác root, hãy liệt kê các service account hợp lệ cần đọc metadata (giám sát, log shipper, SSM agent) rồi kiểm thử lại luồng khởi động lại của dịch vụ trên staging.",
        },
      },
      {
        id: "chong-ssrf-tang-ung-dung",
        heading: "Phòng thủ chiều sâu ở tầng ứng dụng: DNS pinning và allowlist",
        paragraphs: [
          "Nếu ứng dụng bắt buộc phải fetch URL do người dùng cung cấp (ví dụ webhook outbound), hãy cô lập toàn bộ traffic này qua một egress proxy chuyên dụng như Squid/Envoy chạy trong subnet tách biệt và không có route tới VPC nội bộ.",
          "Ở cấp code, luôn parse URL nghiêm ngặt, chỉ cho phép scheme http/https, resolve DNS một lần, kiểm tra toàn bộ địa chỉ IP trả về không nằm trong dải private/loopback/link-local/multicast rồi kết nối trực tiếp tới IP đã kiểm tra (kèm SNI/Host đúng) để chặn đứng DNS rebinding.",
        ],
        bullets: [
          "Tắt auto-follow redirect hoặc lặp lại bước kiểm tra IP/scheme trên mỗi lần nhận 301/302/307.",
          "Chặn các dải RFC1918 (10/8, 172.16/12, 192.168/16), loopback (127/8, ::1), CGNAT (100.64/10) và link-local (169.254/16, fe80::/10).",
          "Đặt timeout ngắn (3-5 giây) và giới hạn dung lượng response body để chặn biến thể DoS/read-amplification.",
        ],
      },
    ],
  },
  {
    slug: "hardening-systemd-unit-va-rootless-docker",
    title: "Hardening Linux systemd unit và triển khai Rootless Docker trên production",
    excerpt:
      "Hướng dẫn chuyên sâu về sandboxing tiến trình bằng systemd, tách Docker daemon khỏi quyền root thông qua user namespaces, cấu hình cgroup v2 và đo điểm bảo mật bằng systemd-analyze.",
    category: "infrastructure",
    format: "Deep-Dive",
    tags: ["linux", "systemd", "rootless-docker", "sandboxing", "hardening"],
    publishedAt: "2026-11-28",
    readMinutes: 14,
    author: "hungsysadmin",
    sections: [
      {
        id: "co-lap-tien-trinh-systemd",
        heading: "Cắt giảm quyền thừa bằng các directive sandboxing của systemd",
        paragraphs: [
          "Rất nhiều dịch vụ tự viết trên Linux vẫn chạy bằng root hoặc có quyền ghi khắp filesystem dù thực tế chỉ cần đọc config, ghi một thư mục dữ liệu nhỏ và mở một TCP socket. Systemd tích hợp sẵn Linux namespaces, seccomp và capabilities ngay trong unit file, giúp thu hẹp blast radius mà không cần cài thêm công cụ bên thứ ba.",
          "Chiến lược thực dụng là bắt đầu từ một baseline an toàn (NoNewPrivileges, ProtectSystem=strict, PrivateTmp, ProtectHome), cấp lại quyền ghi duy nhất qua StateDirectory hoặc ReadWritePaths, sau đó kiểm tra dịch vụ có hoạt động ổn định trong tải thực tế không.",
        ],
        code: {
          title: "/etc/systemd/system/worker-api.service",
          language: "ini",
          content: [
            "[Unit]",
            "Description=Worker API Service",
            "After=network-online.target",
            "Wants=network-online.target",
            "",
            "[Service]",
            "User=worker",
            "Group=worker",
            "ExecStart=/usr/local/bin/worker-api --listen 127.0.0.1:8080",
            "StateDirectory=worker-api",
            "NoNewPrivileges=true",
            "PrivateTmp=true",
            "PrivateDevices=true",
            "ProtectSystem=strict",
            "ProtectHome=true",
            "ProtectKernelTunables=true",
            "ProtectControlGroups=true",
            "ProtectKernelModules=true",
            "RestrictSUIDSGID=true",
            "RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX",
            "CapabilityBoundingSet=",
            "SystemCallFilter=@system-service",
            "SystemCallErrorNumber=EPERM",
            "UMask=0027",
            "Restart=on-failure",
            "",
            "[Install]",
            "WantedBy=multi-user.target",
          ].join("\n"),
        },
        callout: {
          kind: "tip",
          title: "Ưu tiên StateDirectory thay vì mkdir thủ công",
          body: "Khi khai báo StateDirectory=worker-api, systemd tự tạo /var/lib/worker-api với đúng quyền sở hữu User/Group và tự thêm thư mục đó vào danh sách writable ngay cả khi ProtectSystem=strict đang bật.",
        },
      },
      {
        id: "rootless-docker-user-namespaces",
        heading: "Cách Rootless Docker tách daemon khỏi quyền root",
        paragraphs: [
          "Với Docker truyền thống, daemon dockerd chạy dưới quyền root. Bất kỳ ai hoặc pipeline CI nào được quyền gọi /var/run/docker.sock thực chất đều có thể mount filesystem host vào container và chiếm quyền root trong vài giây. Rootless Docker giải quyết triệt để nguy cơ này bằng cách chạy cả dockerd lẫn containerd bên trong user namespace của một tài khoản không đặc quyền.",
          "Khi tiến trình bên trong container thấy mình là UID 0, ở ngoài kernel host nó thực chất đang chạy dưới UID thường hoặc một UID phụ từ dải subuid (ví dụ 100000-165535). Kể cả trong kịch bản container escape xấu nhất, kẻ tấn công vẫn bị kẹt trong phạm vi quyền của user thường đó.",
        ],
        bullets: [
          "Cài đặt uidmap và đảm bảo /etc/subuid cùng /etc/subgid cấp đủ ít nhất 65536 ID cho user chạy Docker.",
          "Không cấp quyền sudo cho user chạy container; tách riêng tài khoản vận hành SSH và tài khoản dịch vụ.",
          "Tận dụng slirp4netns hoặc pasta (nhanh hơn trên kernel mới) để cô lập network stack của user namespace.",
        ],
      },
      {
        id: "trien-khai-va-cau-hinh-cgroup",
        heading: "Cấu hình cgroup v2 delegation và xử lý port dưới 1024",
        paragraphs: [
          "Để áp giới hạn CPU/RAM (--memory, --cpus) cho Rootless Docker trên Linux hiện đại, hệ thống cần chạy cgroup v2 và bật delegation các controller cpu, cpuset, io, memory, pids cho systemd user slice. Nếu bỏ qua bước này, container vẫn khởi động nhưng các cờ giới hạn tài nguyên sẽ bị bỏ qua.",
          "Ngoài ra, user thường không bind trực tiếp được port 80/443. Trên production, kiến trúc sạch nhất là đặt reverse proxy (Nginx/Caddy) ở host hoặc dùng ambient capability tối thiểu, còn container rootless chỉ bind ở loopback port cao như 127.0.0.1:8080.",
        ],
        code: {
          title: "Bật cgroup v2 delegation và thiết lập Rootless Docker",
          language: "bash",
          content: [
            "# 1. Tạo user chạy container không có sudo",
            "sudo useradd -m -s /bin/bash svc-docker",
            "sudo loginctl enable-linger svc-docker",
            "",
            "# 2. Bật delegate controller cho systemd user slice",
            "sudo mkdir -p /etc/systemd/system/user@.service.d",
            "sudo tee /etc/systemd/system/user@.service.d/delegate.conf <<'EOF'",
            "[Service]",
            "Delegate=cpu cpuset io memory pids",
            "EOF",
            "sudo systemctl daemon-reload",
            "",
            "# 3. Cài đặt dưới phiên của svc-docker (sau khi xác minh script)",
            "dockerd-rootless-setuptool.sh install",
            "systemctl --user enable --now docker",
            "export DOCKER_HOST=unix:///run/user/$(id -u)/docker.sock",
          ].join("\n"),
        },
        callout: {
          kind: "warning",
          title: "Lưu ý loginctl enable-linger",
          body: "Nếu quên enable-linger cho user dịch vụ, systemd sẽ tắt toàn bộ tiến trình user slice — kéo sập mọi container đang chạy — ngay khi bạn đăng xuất phiên SSH.",
        },
      },
      {
        id: "kiem-dinh-systemd-analyze",
        heading: "Chấm điểm bảo mật bằng systemd-analyze security",
        paragraphs: [
          "Trước khi đưa một unit file mới vào vận hành, chạy systemd-analyze security để nhận báo cáo chi tiết về mức độ phơi nhiễm (EXPOSURE từ 0.0 an toàn nhất tới 10.0 rủi ro cao). Mục tiêu thực tế cho các daemon internet-facing trên production là giữ điểm dưới 2.5 mà không làm gãy khả năng bảo trì.",
          "Với lỗi quyền khi dịch vụ đột ngột dừng sau khi bật SystemCallFilter, hãy kiểm tra journalctl để xác định đúng syscall bị chặn thay vì gỡ bỏ cả bộ lọc.",
        ],
        code: {
          title: "Kiểm tra điểm phơi nhiễm và debug syscall",
          language: "bash",
          content: [
            "systemd-analyze security worker-api.service",
            "systemd-analyze verify /etc/systemd/system/worker-api.service",
            "journalctl -u worker-api.service -n 50 --no-pager",
          ].join("\n"),
        },
      },
    ],
  },
  {
    slug: "wireguard-mesh-mtu-mss-split-tunnel",
    title: "WireGuard Mesh VPN: tính toán MTU, MSS clamping và split-tunnel không rớt gói",
    excerpt:
      "Giải thích cặn kẽ overhead của WireGuard trên IPv4/IPv6/PPPoE, công thức chọn MTU chuẩn, cấu hình MSS clamping bằng nftables và thiết kế split-tunnel ổn định bằng policy routing.",
    category: "networking",
    format: "Deep-Dive",
    tags: ["wireguard", "mtu", "mss-clamping", "vpn", "linux-networking"],
    publishedAt: "2026-11-15",
    readMinutes: 13,
    author: "hungsysadmin",
    sections: [
      {
        id: "tinh-toan-mtu-chinh-xac",
        heading: "Tính toán overhead thực tế của WireGuard trên IPv4, IPv6 và PPPoE",
        paragraphs: [
          "Kinh điển nhất khi dựng WireGuard site-to-site hoặc mesh VPN là SSH kết nối được, ping vẫn thông, nhưng mở trang web HTTPS hoặc curl tải file lớn thì treo cứng ở bước bắt tay TLS. Nguyên nhân gần như luôn là gói tin lớn vượt quá MTU thực tế của đường truyền ngoài và gặp ICMP Fragmentation Needed bị firewall dọc đường âm thầm drop (PMTUD black hole).",
          "WireGuard mặc định đặt MTU = 1420 (giả định outer link MTU = 1500 chạy trên IPv4). Thực tế, nếu kết nối qua PPPoE (MTU 1492) hoặc đi qua IPv6 outer endpoint, overhead tăng thêm 8–20 byte khiến gói tin bị cắt hoặc rớt giữa đường.",
        ],
        bullets: [
          "Outer IPv4 overhead = 20 (IPv4) + 8 (UDP) + 32 (WireGuard header/tag) = 60 byte → MTU 1440 tối đa lý thuyết trên link 1500.",
          "Outer IPv6 overhead = 40 (IPv6) + 8 (UDP) + 32 (WireGuard) = 80 byte → MTU 1420 trên link 1500 (đây là lý do WireGuard chọn mặc định 1420).",
          "Đường truyền PPPoE (1492) + IPv6 outer → 1492 - 80 = 1412; nếu muốn dự phòng cho tunnel lồng VLAN/4G CGNAT, mức an toàn phổ biến là MTU = 1380.",
        ],
        code: {
          title: "Kiểm tra PMTU thực tế tới endpoint VPN",
          language: "bash",
          content: [
            "# Payload tối đa không phân mảnh = MTU - 28 (20 IPv4 + 8 ICMP)",
            "# Với MTU 1492 (PPPoE): 1492 - 28 = 1464",
            "ping -M do -s 1464 -c 3 203.0.113.10",
            "",
            "# Với MTU 1500 (Ethernet chuẩn): 1500 - 28 = 1472",
            "ping -M do -s 1472 -c 3 203.0.113.10",
            "",
            "# Xem MTU hiện tại của interface wg0",
            "ip link show wg0",
          ].join("\n"),
        },
      },
      {
        id: "mss-clamping-nftables",
        heading: "Khắc phục triệt để treo TLS bằng TCP MSS clamping",
        paragraphs: [
          "Ngay cả khi bạn đã đặt MTU chuẩn trên hai đầu WireGuard, các máy trạm phía sau LAN vẫn mặc định tin rằng MTU là 1500 và quảng cáo TCP MSS = 1460 trong gói SYN. Trên những mạng chặn ICMP hoặc qua đường truyền di động thất thường, MSS clamping tại gateway VPN là lớp bảo hiểm cực kỳ hiệu quả.",
          "Với nftables, chỉ cần một rule nhỏ trên chain forward để tự động hạ TCP MSS về đúng giá trị path MTU của interface WireGuard, đảm bảo mọi phiên HTTPS, cơ sở dữ liệu hay SSH đều không bao giờ gửi gói quá khổ.",
        ],
        code: {
          title: "/etc/nftables.d/wg-mss-clamp.nft",
          language: "nftables",
          content: [
            "table inet wg_mangle {",
            "  chain forward {",
            "    type filter hook forward priority mangle; policy accept;",
            "    oifname \"wg0\" tcp flags syn / syn,rst tcp option maxseg size set rt mtu",
            "    iifname \"wg0\" tcp flags syn / syn,rst tcp option maxseg size set rt mtu",
            "  }",
            "}",
          ].join("\n"),
        },
        callout: {
          kind: "tip",
          title: "Dùng set rt mtu thay vì gán cứng con số",
          body: "Biểu thức maxseg size set rt mtu để kernel tự tính toán TCP MSS theo MTU tuyến đường ra (trừ 40 byte với IPv4 hoặc 60 byte với IPv6). Cách này đúng cho cả dual-stack và không phải sửa firewall mỗi khi bạn hạ MTU của wg0.",
        },
      },
      {
        id: "dinh-tuyen-split-tunnel",
        heading: "Thiết kế AllowedIPs và Policy Routing cho split-tunnel sạch",
        paragraphs: [
          "WireGuard dùng AllowedIPs cho cả hai vai trò: bảng định tuyến (khi wg-quick dựng interface) và bộ lọc nguồn hợp lệ (Cryptokey Routing). Vì thế, khi dựng mesh VPN nội bộ, hãy liệt kê đúng các subnet quản trị thay vì 0.0.0.0/0 để lưu lượng internet công cộng không bị kéo vòng qua hub.",
          "Nếu bạn có nhiều node mesh hoặc cần đẩy riêng một vài dải lưu lượng qua exit node mà vẫn giữ SSH quản trị vào IP public máy chủ, hãy đặt Table = off và điều khiển bằng ip rule + bảng định tuyến riêng.",
        ],
        code: {
          title: "/etc/wireguard/wg0.conf (split-tunnel node nội bộ)",
          language: "ini",
          content: [
            "[Interface]",
            "Address = 10.77.0.2/24, fd77:0::2/64",
            "PrivateKey = <PRIVATE_KEY_CUA_NODE>",
            "MTU = 1380",
            "ListenPort = 51820",
            "PostUp = sysctl -w net.ipv4.ip_forward=1",
            "",
            "[Peer]",
            "# Hub VPC Production",
            "PublicKey = <PUBLIC_KEY_CUA_HUB>",
            "Endpoint = vpn.example.com:51820",
            "AllowedIPs = 10.77.0.0/24, 10.20.0.0/16, fd77:0::/64",
            "PersistentKeepalive = 25",
          ].join("\n"),
        },
        callout: {
          kind: "warning",
          title: "Tránh xung đột AllowedIPs chồng lấn trên cùng interface",
          body: "Trong cùng một interface WireGuard, hai peer không được khai báo cùng một prefix giống hệt nhau; nếu có, gói trả về sẽ chỉ đi tới peer cấu hình sau cùng và gây lỗi định tuyến một chiều khó đoán.",
        },
      },
      {
        id: "chan-doan-rot-goi-thuc-te",
        heading: "Quy trình chẩn đoán nhanh khi traffic qua tunnel chập chờn",
        paragraphs: [
          "Khi gặp sự cố không đi qua được VPN, đi theo thứ tự từ dưới lên: kiểm tra handshake mới nhất, đối chiếu rx/tx counter, đo MTU thực và cuối cùng soi tcpdump trên wg0 để tách biệt lỗi firewall với lỗi định tuyến bất đối xứng.",
        ],
        code: {
          title: "Bộ lệnh kiểm tra WireGuard hàng ngày",
          language: "bash",
          content: [
            "sudo wg show wg0",
            "ip route get 10.20.1.15",
            "sudo tcpdump -ni wg0 \"tcp[tcpflags] & (tcp-syn) != 0\"",
            "sudo nft list table inet wg_mangle",
          ].join("\n"),
        },
      },
    ],
  },
  {
    slug: "edge-caching-cache-control-core-web-vitals",
    title: "Chiến lược Edge Caching, Cache-Control và tối ưu Core Web Vitals cho web đọc nhiều",
    excerpt:
      "Playbook phân tầng header Cache-Control cho HTML, tài nguyên bất biến và API, áp dụng stale-while-revalidate tránh thundering herd và kéo LCP xuống dưới 1.5s cho blog, diễn đàn đọc nhiều.",
    category: "web",
    format: "Playbook",
    tags: ["edge-caching", "cache-control", "cdn", "core-web-vitals", "lcp"],
    publishedAt: "2026-10-30",
    readMinutes: 11,
    author: "hungsysadmin",
    sections: [
      {
        id: "phan-tang-header-cache-control",
        heading: "Phân tách tài nguyên bất biến, HTML động và dữ liệu cá nhân hóa",
        paragraphs: [
          "Với blog kỹ thuật và diễn đàn đọc nhiều, hơn 85% lượt truy cập là khách vãng lai chỉ đọc nội dung. Nếu mọi request đều đi thẳng về origin để render lại cùng một trang HTML, bạn vừa tốn CPU vô ích vừa đẩy TTFB lên cao khi có bài viết lên xu hướng.",
          "Chìa khóa là chia tài nguyên thành 3 lớp rõ ràng: asset có hash ở tên file (cache 1 năm immutable), HTML công khai (cache ngắn ở browser, dài hơn ở CDN bằng s-maxage kèm stale-while-revalidate) và dữ liệu phụ thuộc phiên đăng nhập (no-store hoặc private).",
        ],
        code: {
          title: "Phân tầng Cache-Control cho 3 nhóm route trên Nginx",
          language: "nginx",
          content: [
            "# 1. CSS/JS/font có content hash trong tên file",
            "location /assets/ {",
            "    add_header Cache-Control \"public, max-age=31536000, immutable\";",
            "    access_log off;",
            "}",
            "",
            "# 2. Trang bài viết công khai (tách max-age trình duyệt và s-maxage CDN)",
            "location /blog/ {",
            "    add_header Cache-Control \"public, max-age=60, s-maxage=600, stale-while-revalidate=300\";",
            "    add_header Vary \"Accept-Encoding\";",
            "}",
            "",
            "# 3. Endpoint phụ thuộc phiên đăng nhập hoặc CSRF",
            "location /api/me {",
            "    add_header Cache-Control \"private, no-store\";",
            "}",
          ].join("\n"),
        },
        callout: {
          kind: "security",
          title: "Cấm cache nhầm phản hồi có Set-Cookie",
          body: "Nếu response HTML công khai vô tình đính header Set-Cookie (như session cookie mới tạo), edge CDN có thể cache luôn cookie đó và phát lại cho người đọc khác. Kiểm tra kỹ middleware auth để chỉ phát hành session cookie khi thực sự đăng nhập.",
        },
      },
      {
        id: "stale-while-revalidate-va-purge",
        heading: "Tránh thundering herd bằng stale-while-revalidate và purge có chọn lọc",
        paragraphs: [
          "Khi một bài viết nóng hết hạn cache đúng lúc có 500 request đồng thời, nếu không có stale-while-revalidate hoặc origin coalescing, cả 500 request sẽ ập vào origin cùng giây. Cơ chế SWR cho phép edge tiếp tục trả bản cũ ngay lập tức trong khi chỉ đẩy một request nền về origin làm mới cache.",
          "Kết hợp thêm stale-if-error=86400 để trang đọc vẫn sống khỏe khi origin bảo trì nhanh hoặc gặp spike DB ngắn hạn.",
        ],
        bullets: [
          "Ưu tiên xóa cache theo tag/surrogate key (ví dụ article:hardening-nginx) thay vì Purge Everything mỗi khi sửa một lỗi chính tả.",
          "Gắn query string version có kiểm soát cho hình ảnh minh họa nếu thay ảnh cùng tên.",
          "Giữ giá trị s-maxage ở mức thực dụng (5–15 phút cho trang diễn đàn, 1–24 giờ cho bài blog ít đổi).",
        ],
      },
      {
        id: "toi-uu-lcp-cls-inp",
        heading: "Cắt LCP dưới 1.5s, giữ CLS bằng 0 và giảm blocking luồng chính",
        paragraphs: [
          "Cache ở edge chỉ giúp phần TTFB — nửa đầu của hành trình hiển thị. Để đạt Core Web Vitals xanh trên điện thoại 4G, trình duyệt cần tải xong font, CSS trọng yếu và ảnh hero càng sớm càng tốt mà không phải nhảy layout.",
          "Tránh lạm dụng lazy-loading cho ảnh nằm trên màn hình đầu tiên (above the fold): gắn fetchpriority=\"high\" cho ảnh LCP và luôn khai báo sẵn width/height hoặc aspect-ratio để trình duyệt giữ chỗ ngay từ frame đầu.",
        ],
        bullets: [
          "Subsetting font tiếng Việt (WOFF2) và dùng font-display: swap kèm size-adjust để hạn chế layout shift.",
          "Trì hoãn script không thiết yếu bằng defer; giữ CSS đầu trang nhỏ gọn, tránh import cả thư viện icon chỉ để vẽ 5 SVG.",
          "Tránh dựng DOM quá lớn ở trang danh sách bài viết bằng cách phân trang rõ ràng (15–20 mục mỗi trang).",
        ],
        callout: {
          kind: "tip",
          title: "Kiểm tra ảnh LCP có bị chặn bởi JavaScript không",
          body: "Nếu ảnh đầu trang chỉ được render sau khi bundle client hydrate xong, TTFB có nhanh 50ms thì LCP vẫn dễ vượt 3 giây. Luôn render sẵn thẻ img/picture ngay trong HTML server.",
        },
      },
      {
        id: "do-luong-va-ngan-ngua-ro-ri-cache",
        heading: "Kiểm tra tỷ lệ HIT/MISS và phát hiện header xung đột",
        paragraphs: [
          "Đừng tin vào cấu hình trên giấy: hãy kiểm tra trực tiếp hai lần curl liên tiếp qua edge để xác nhận cf-cache-status hoặc x-cache chuyển từ MISS sang HIT, đồng thời đảm bảo age tăng dần đúng như s-maxage đã đặt.",
        ],
        code: {
          title: "Kiểm chứng trạng thái cache từ edge",
          language: "bash",
          content: [
            "curl -sSI https://techblog.example.com/blog/hardening-nginx-csp-header-production | grep -iE \"cache-control|age|cf-cache-status|x-cache|vary\"",
            "sleep 2",
            "curl -sSI https://techblog.example.com/blog/hardening-nginx-csp-header-production | grep -iE \"cache-control|age|cf-cache-status|x-cache|vary\"",
          ].join("\n"),
        },
      },
    ],
  },
  {
    slug: "so-sanh-ssr-islands-vs-spa-thuan",
    title: "So sánh SSR + Islands và SPA thuần cho ứng dụng nội dung, diễn đàn",
    excerpt:
      "Kết quả benchmark nội bộ giữa kiến trúc SSR + Islands và SPA thuần trên thiết bị di động tầm trung: TTFB, dung lượng JS bundle, thời gian hydration và ma trận chọn kiến trúc thực tế.",
    category: "frameworks",
    format: "Benchmark",
    tags: ["ssr", "islands-architecture", "spa", "hydration", "ttfb"],
    publishedAt: "2026-10-14",
    readMinutes: 12,
    author: "hungsysadmin",
    sections: [
      {
        id: "boi-canh-va-phuong-phap-do",
        heading: "Thiết lập bài đo thực tế cho trang bài viết và trang thảo luận",
        paragraphs: [
          "Chúng tôi dựng hai bản triển khai có cùng giao diện, cùng CSS và cùng dữ liệu từ một trang bài viết kỹ thuật (kèm mục lục, khối code, 20 bình luận) và một trang chủ diễn đàn 30 chủ đề. Một bản dùng kiến trúc SSR + Islands (HTML đầy đủ từ server, chỉ hydrate form bình luận và nút upvote), bản còn lại là SPA thuần dùng client-side router.",
          "Phép đo thực hiện qua WebPageTest và Lighthouse CLI với profile 4G chậm (RTT 150ms, băng thông 1.6 Mbps) và CPU throttle 4x để phản ánh đúng trải nghiệm người đọc bằng điện thoại tầm trung.",
        ],
        bullets: [
          "Mỗi kịch bản chạy 5 lần và lấy giá trị trung vị (p50) để loại bỏ nhiễu mạng nhất thời.",
          "Tất cả tài nguyên tĩnh cùng được nén Brotli và phục vụ sau một edge cache giống hệt nhau.",
          "Đo tách biệt hai trạng thái: cold cache (origin render) và warm cache (edge HIT).",
        ],
      },
      {
        id: "ttfb-va-kich-thuoc-bundle",
        heading: "Chênh lệch rõ rệt về JS bundle, FCP và LCP",
        paragraphs: [
          "Ở kịch bản đọc bài viết, SPA thuần phải tải xong toàn bộ JS framework, router, parser và gọi thêm 1–2 API JSON trước khi vẽ được dòng chữ đầu tiên. Khi bật warm cache tại edge, TTFB của SSR + Islands nhỉnh hơn một chút (hoặc ngang bằng khi HTML được cache), nhưng khoảng cách đến FCP và LCP lại giãn ra rất xa do lượng JS phải parse/compile nhỏ hơn gần 6 lần.",
          "Dưới đây là bảng số liệu trung vị ghi nhận trong bài test:",
        ],
        code: {
          title: "Kết quả benchmark trung vị (4G chậm, CPU 4x)",
          language: "text",
          content: [
            "Chi so                  | SSR + Islands (warm) | SPA thuan (warm)",
            "------------------------|----------------------|-----------------",
            "TTFB                    | 95 ms                | 72 ms",
            "HTML ban dau            | 28 KB (Brotli)       | 2.1 KB (Brotli)",
            "JS tai ve trang bai viet| 24 KB (Brotli)       | 148 KB (Brotli)",
            "FCP                     | 640 ms               | 1,920 ms",
            "LCP                     | 880 ms               | 2,410 ms",
            "Total Blocking Time     | 38 ms                | 310 ms",
            "INP (click nut upvote)  | 42 ms                | 118 ms",
          ].join("\n"),
        },
        callout: {
          kind: "tip",
          title: "Đừng chỉ nhìn mỗi TTFB khi đánh giá tốc độ",
          body: "SPA thuần có thể trả vỏ index.html rỗng cực nhanh ở TTFB 70ms, nhưng người dùng vẫn nhìn màn hình trắng cho tới khi JS bundle chạy xong và API trả dữ liệu. FCP, LCP và TBT mới phản ánh trung thực cảm nhận nhanh hay chậm.",
        },
      },
      {
        id: "chi-phi-hydration-va-tuong-tac",
        heading: "Vì sao Islands giảm mạnh Long Tasks và cải thiện INP",
        paragraphs: [
          "Ngay cả khi dùng SSR truyền thống (full-page hydration), trình duyệt vẫn phải chạy JavaScript để tái dựng cây component cho toàn bộ header, sidebar, footer và nội dung bài viết tĩnh. Trên bài blog dài có nhiều khối syntax highlighting, công việc hydration đó dễ tạo ra Long Task kéo dài trên 200ms.",
          "Mô hình Islands cô lập đúng những vùng có trạng thái tương tác — ví dụ ô tìm kiếm, nút upvote hoặc form gửi bình luận. Phần còn lại là HTML thuần túy với chi phí runtime bằng 0, giúp luồng chính rảnh tay phản hồi ngay khi người dùng chạm màn hình.",
        ],
        bullets: [
          "Không phải serialize toàn bộ bài viết dài 3.000 từ hai lần (một lần trong HTML, một lần trong script JSON hydration state).",
          "Dễ áp dụng Content-Security-Policy chặt chẽ vì lượng script phía client ít và dễ kiểm soát nguồn gốc.",
          "Ít gánh nặng nâng cấp thư viện client khi nội dung chiếm đa số trang.",
        ],
        callout: {
          kind: "warning",
          title: "Điểm cần cẩn trọng khi chia Island quá nhỏ",
          body: "Nếu hai Island cần chia sẻ state phức tạp liên tục (như trình soạn thảo WYSIWYG đồng bộ với bảng thuộc tính và canvas vẽ biểu đồ), việc truyền state qua event bus thủ công sẽ trở nên rối rắm. Khi đó hãy gom chúng vào một Island duy nhất hoặc cân nhắc SPA cho phân hệ đó.",
        },
      },
      {
        id: "ma-tran-chon-kien-truc",
        heading: "Ma trận chọn kiến trúc cho dự án mới",
        paragraphs: [
          "Không có kiến trúc nào thắng tuyệt đối trên mọi bài toán. Quyết định đúng dựa trên tỷ lệ đọc/tương tác, yêu cầu SEO và mức độ phức tạp của trạng thái client.",
        ],
        bullets: [
          "Chọn SSR + Islands khi sản phẩm thiên về đọc nội dung, SEO, diễn đàn, tài liệu kỹ thuật, trang thương mại điện tử hoặc dashboard nhẹ.",
          "Chọn SPA thuần khi ứng dụng là công cụ làm việc chạy liên tục trong một tab (IDE trên web, Figma clone, bảng điều khiển realtime dày đặc state liên kết) và không phụ thuộc vào cold load SEO.",
          "Chiến lược lai hiệu quả: dựng site chính, blog và trang public bằng SSR + Islands; tách riêng khu vực editor nặng thành một route ứng dụng client chuyên biệt.",
        ],
      },
    ],
  },
];

export function getArticleBySlug(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}

export function getArticlesByCategory(category: string): Article[] {
  const normalized = category.trim().toLowerCase();
  if (!normalized || normalized === "all") return [...ARTICLES];
  return ARTICLES.filter((article) => article.category === normalized);
}

export function getAllTags(): Array<{ tag: string; count: number }> {
  const entries: Array<{ tag: string; count: number }> = [];
  for (const article of ARTICLES) {
    for (const rawTag of article.tags) {
      const tag = rawTag.trim().toLowerCase();
      if (!tag) continue;
      const existing = entries.find((entry) => entry.tag === tag);
      if (existing) {
        existing.count += 1;
      } else {
        entries.push({ tag, count: 1 });
      }
    }
  }
  return entries.sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0;
  });
}

export function searchArticles(query: string, category?: string): Article[] {
  const cat = category ? category.trim().toLowerCase() : "";
  const base =
    cat && cat !== "all"
      ? ARTICLES.filter((article) => article.category === cat)
      : ARTICLES;

  const q = query.trim().toLowerCase();
  if (!q) return [...base];

  return base.filter((article) => {
    if (article.title.toLowerCase().includes(q)) return true;
    if (article.excerpt.toLowerCase().includes(q)) return true;
    if (article.category.toLowerCase().includes(q)) return true;
    if (article.tags.some((tag) => tag.toLowerCase().includes(q))) return true;
    if (article.sections.some((section) => section.heading.toLowerCase().includes(q))) {
      return true;
    }
    return false;
  });
}
