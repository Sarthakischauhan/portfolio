import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

function SdkSymbol({ name, className = "h-8 w-8 shrink-0" }) {
  const common = {
    viewBox: "5 5 38 38",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
    className,
  };

  switch (name) {
    case "chat-sdk":
      // A chat window: header bar, one incoming bubble, one outgoing bubble, a caret in the input
      return (
        <svg {...common}>
          <rect x="8" y="9" width="32" height="30" rx="2" strokeOpacity="0.5" />
          <line x1="8" y1="15" x2="40" y2="15" strokeOpacity="0.28" />
          <rect x="12" y="19" width="14" height="5" rx="2.5" strokeOpacity="0.55" />
          <rect x="22" y="27" width="14" height="5" rx="2.5" fill="currentColor" fillOpacity="0.85" stroke="none" />
          <line x1="12.5" y1="33.5" x2="12.5" y2="36.5" strokeOpacity="0.7" />
        </svg>
      );
    case "symphony-harness":
      // A runtime frame around the model, with tool calls going out and events coming back
      return (
        <svg {...common}>
          <rect x="7" y="9" width="34" height="30" rx="3" strokeOpacity="0.28" strokeDasharray="3 3.5" />
          <circle cx="17" cy="24" r="5" strokeOpacity="0.55" />
          <circle cx="17" cy="24" r="1.8" fill="currentColor" fillOpacity="0.85" stroke="none" />
          <line x1="22" y1="22" x2="29" y2="16" strokeOpacity="0.45" />
          <line x1="22.5" y1="24" x2="29" y2="24" strokeOpacity="0.45" />
          <line x1="22" y1="26" x2="29" y2="32" strokeOpacity="0.45" />
          <rect x="29" y="13.5" width="6" height="5" rx="1" fill="#000" stroke="currentColor" />
          <rect x="29" y="21.5" width="6" height="5" rx="1" fill="#000" stroke="currentColor" />
          <rect x="29" y="29.5" width="6" height="5" rx="1" fill="#000" stroke="currentColor" />
        </svg>
      );
    default:
      return null;
  }
}

export default function SdkList({ sdks = [] }) {
  return (
    <ul className="divide-y divide-white/[0.06]">
      {sdks.map((sdk) => {
        const external = sdk.href.startsWith("http");
        return (
          <li key={sdk.name}>
            <Link
              href={sdk.href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group -mx-2.5 flex items-center gap-4 rounded-md px-2.5 py-4 transition-colors hover:bg-white/[0.035]"
            >
              <SdkSymbol
                name={sdk.name}
                className="h-8 w-8 shrink-0 text-white/60 transition-colors group-hover:text-white"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs text-white/40">
                  <code className="truncate font-mono text-[11px] text-white/45">
                    {sdk.install}
                  </code>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/75 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                </div>
                <div className="text-sm font-medium leading-snug text-white/90 transition-colors group-hover:text-white">
                  {sdk.title}
                </div>
                <p className="text-xs leading-relaxed text-white/45">{sdk.desc}</p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
