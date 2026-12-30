export function BlogSymbol({ slug, className = "h-11 w-11 shrink-0" }) {
  switch (slug) {
    case "symphony-harness":
      // Sculptural orbital agent harness emblem: core model + dashed run loop + 3 tool nodes
      return (
        <svg
          viewBox="5 5 38 38"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <circle cx="24" cy="24" r="16" strokeOpacity="0.28" strokeDasharray="3 3.5" />
          <circle cx="24" cy="24" r="9" strokeOpacity="0.5" />
          <circle cx="24" cy="24" r="3.2" fill="currentColor" fillOpacity="0.85" stroke="none" />
          <line x1="24" y1="8" x2="24" y2="15" strokeOpacity="0.45" />
          <line x1="37.8" y1="32" x2="31.8" y2="28.5" strokeOpacity="0.45" />
          <line x1="10.2" y1="32" x2="16.2" y2="28.5" strokeOpacity="0.45" />
          <circle cx="24" cy="8" r="2.6" fill="rgb(var(--paper))" stroke="currentColor" />
          <circle cx="37.8" cy="32" r="2.6" fill="rgb(var(--paper))" stroke="currentColor" />
          <circle cx="10.2" cy="32" r="2.6" fill="rgb(var(--paper))" stroke="currentColor" />
        </svg>
      );
    case "prompt-caching":
      // Stacked prompt blocks: a cached prefix (solid) with a dashed fresh block beneath and a reuse arc
      return (
        <svg
          viewBox="5 5 38 38"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <rect x="11" y="9" width="22" height="7" rx="1.2" strokeOpacity="0.5" />
          <rect x="11" y="18" width="22" height="7" rx="1.2" strokeOpacity="0.5" />
          <rect x="11" y="27" width="22" height="7" rx="1.2" strokeDasharray="3 2.5" />
          <path d="M37 13.5C41 17 41 26 37 29.5" strokeOpacity="0.6" />
          <path d="M37 29.5l-3.4-0.4M37 29.5l0.5-3.4" strokeOpacity="0.6" />
          <circle cx="15" cy="38.5" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case "cleanSS-groq":
      // Sculptural viewfinder crop + layered auto-sorted screenshots emblem
      return (
        <svg
          viewBox="5 5 38 38"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M9 15V9h6M39 15V9h-6M9 33v6h6M39 33v6h-6" strokeOpacity="0.42" />
          <rect x="14" y="15" width="16" height="11" rx="1.2" strokeOpacity="0.45" />
          <rect x="18" y="21" width="16" height="12" rx="1.2" fill="rgb(var(--paper))" stroke="currentColor" />
          <line x1="22" y1="25.5" x2="30" y2="25.5" strokeOpacity="0.65" />
          <line x1="22" y1="29" x2="27" y2="29" strokeOpacity="0.4" />
          <circle cx="35" cy="14" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case "cant-beat-oauth2":
      // Sculptural interlocking auth rings + minimal token key bridge
      return (
        <svg
          viewBox="5 5 38 38"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <circle cx="18" cy="24" r="10.5" strokeOpacity="0.35" />
          <circle cx="30" cy="24" r="10.5" strokeOpacity="0.35" />
          <circle cx="17" cy="24" r="3.4" stroke="currentColor" />
          <path d="M20.4 24H35M29 24v3.5M33.2 24v2.4" stroke="currentColor" />
        </svg>
      );
    default:
      return (
        <svg
          viewBox="5 5 38 38"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M24 8L40 24 24 40 8 24Z" strokeOpacity="0.5" />
          <circle cx="24" cy="24" r="3" />
        </svg>
      );
  }
}
