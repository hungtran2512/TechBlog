export function BrandMark({ compact }: { compact?: boolean }) {
  return (
    <span className="brand-mark">
      <svg
        className="brand-icon"
        viewBox="0 0 36 36"
        width="32"
        height="32"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="1.5"
          y="1.5"
          width="33"
          height="33"
          rx="9"
          fill="#090d14"
          stroke="currentColor"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        <rect
          x="3.5"
          y="3.5"
          width="29"
          height="29"
          rx="7"
          stroke="#0ea5e9"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <path
          d="M10.5 12.5L17.5 18L10.5 23.5"
          stroke="#10b981"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="19.5"
          y1="23.5"
          x2="25.5"
          y2="23.5"
          stroke="#34d399"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="25.5" cy="11.5" r="2.3" fill="#0ea5e9" />
      </svg>
      <span className="brand-text">
        <span className="brand-wordmark">TechBlog</span>
        {compact ? null : <span className="brand-tag">hungsysadmin</span>}
      </span>
    </span>
  );
}
