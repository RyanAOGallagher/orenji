// The original site's minimalist orange (old-site/public/orange.svg), inline so no asset fetch is needed.
export const Orange = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
    <circle cx="256" cy="280" r="170" fill="#FF9800" stroke="#1a1a1a" strokeWidth="18" />
    <circle cx="200" cy="250" r="4" fill="#F57C00" />
    <circle cx="310" cy="320" r="5" fill="#F57C00" />
    <circle cx="180" cy="340" r="3" fill="#F57C00" />
    <circle cx="340" cy="240" r="3" fill="#F57C00" />
    <rect x="248" y="90" width="16" height="35" rx="4" fill="#795548" />
    <path d="M256 110 Q 340 40 380 110 Q 340 180 256 110 Z" fill="#4CAF50" stroke="#1a1a1a" strokeWidth="14" strokeLinejoin="round" />
  </svg>
);
