export default function OsLocksStrip({ caption }) {
  return (
    <figure className="not-prose my-8 space-y-3">
      <div className="rounded-[3px] border border-white/10 bg-[#0d0d0d] p-4 sm:p-5">
        <svg
          viewBox="0 0 460 212"
          className="h-auto w-full"
          role="img"
          aria-label="Layered protection: credential vault isolated from workspace tools, user-space approval gate, and OS-level locks on macOS and Linux"
        >
          {/* Top band: Credential isolation */}
          <rect x="6" y="6" width="448" height="76" rx="3" fill="#0a0a0a" stroke="rgba(255,255,255,0.1)" />
          <text
            x="16"
            y="22"
            fill="rgba(255,255,255,0.45)"
            fontFamily="var(--font-ibm-mono), ui-monospace, monospace"
            fontSize="8.5"
            letterSpacing="0.08em"
          >
            CREDENTIAL BOUNDARY
          </text>

          {/* Workspace Agent Box */}
          <rect x="16" y="32" width="112" height="38" rx="2.5" fill="#141414" stroke="rgba(255,255,255,0.16)" />
          <text x="72" y="49" textAnchor="middle" fill="#EDEDED" fontFamily="var(--font-ibm-mono), monospace" fontSize="9.5">
            Agent tools
          </text>
          <text x="72" y="62" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontFamily="var(--font-ibm-mono), monospace" fontSize="8">
            read · search · shell
          </text>

          {/* Denied arrow */}
          <line x1="130" y1="51" x2="174" y2="51" stroke="#db6767" strokeWidth="1.4" strokeDasharray="3 3" />
          <circle cx="152" cy="51" r="7" fill="#231212" stroke="#db6767" strokeWidth="1.1" />
          <path d="M149 48 L155 54 M155 48 L149 54" stroke="#db6767" strokeWidth="1.2" />

          {/* Credential Vault SVG (Key + Lock outside workspace) */}
          <rect x="176" y="32" width="136" height="38" rx="2.5" fill="#1b1710" stroke="#cda059" strokeWidth="1.2" />
          <g transform="translate(186, 41)">
            <circle cx="6" cy="7" r="4.2" fill="none" stroke="#cda059" strokeWidth="1.3" />
            <path d="M10 7 H19 M16 7 V11 M19 7 V10" stroke="#cda059" strokeWidth="1.3" strokeLinecap="round" />
          </g>
          <text x="214" y="49" fill="#f3e2c2" fontFamily="var(--font-ibm-mono), monospace" fontSize="9.5" fontWeight="600">
            User vault · 0600
          </text>
          <text x="214" y="62" fill="rgba(255,255,255,0.5)" fontFamily="var(--font-ibm-mono), monospace" fontSize="8">
            outside workspace
          </text>

          {/* Inject at boundary arrow -> Provider API */}
          <line x1="314" y1="51" x2="348" y2="51" stroke="#799e7c" strokeWidth="1.4" markerEnd="url(#os-green)" />
          <rect x="350" y="32" width="94" height="38" rx="2.5" fill="#121c14" stroke="#799e7c" strokeWidth="1.1" />
          <text x="397" y="49" textAnchor="middle" fill="#d8ebd9" fontFamily="var(--font-ibm-mono), monospace" fontSize="9.5">
            Provider API
          </text>
          <text x="397" y="62" textAnchor="middle" fill="#799e7c" fontFamily="var(--font-ibm-mono), monospace" fontSize="8">
            runtime-only
          </text>

          {/* Bottom band: 3 Enforcement layers (Approval policy vs OS kernel locks) */}
          <text
            x="8"
            y="104"
            fill="rgba(255,255,255,0.45)"
            fontFamily="var(--font-ibm-mono), ui-monospace, monospace"
            fontSize="8.5"
            letterSpacing="0.08em"
          >
            EXECUTION ENFORCEMENT
          </text>

          {/* Card 1: Symphony ApprovalPolicy */}
          <g transform="translate(6, 114)">
            <rect x="0" y="0" width="142" height="90" rx="3" fill="#0a0a0a" stroke="rgba(205,160,89,0.5)" />
            {/* Shield gate icon */}
            <g transform="translate(12, 12)">
              <path d="M8 1 L15 4 V9 C15 13.5 11.8 16.5 8 18 C4.2 16.5 1 13.5 1 9 V4 Z" fill="none" stroke="#cda059" strokeWidth="1.3" />
              <path d="M5 9.5 L7.2 11.7 L11.5 7" fill="none" stroke="#cda059" strokeWidth="1.3" strokeLinecap="round" />
            </g>
            <text x="34" y="21" fill="#EDEDED" fontFamily="var(--font-ibm-mono), monospace" fontSize="10" fontWeight="600">
              Approval policy
            </text>
            <text x="34" y="32" fill="#cda059" fontFamily="var(--font-ibm-mono), monospace" fontSize="8.5">
              user-space gate
            </text>
            <text x="12" y="54" fill="rgba(255,255,255,0.68)" fontFamily="var(--font-ibm-mono), monospace" fontSize="8.5">
              allow / ask / deny
            </text>
            <text x="12" y="68" fill="rgba(255,255,255,0.48)" fontFamily="var(--font-ibm-mono), monospace" fontSize="8.5">
              symlink-safe paths
            </text>
          </g>

          {/* Card 2: macOS Seatbelt */}
          <g transform="translate(159, 114)">
            <rect x="0" y="0" width="142" height="90" rx="3" fill="#0a0a0a" stroke="rgba(140,160,204,0.5)" />
            {/* Apple silhouette mark */}
            <g transform="translate(12, 12)" fill="#8ca0cc">
              <path d="M11.6 9.6 C11.6 7.8 13.1 6.9 13.2 6.8 C12.3 5.5 11 5.3 10.5 5.3 C9.3 5.2 8.2 6 7.6 6 C7 6 6.1 5.3 5.1 5.3 C3.8 5.3 2.6 6.1 1.9 7.3 C0.5 9.7 1.5 13.3 2.9 15.3 C3.6 16.3 4.4 17.4 5.5 17.3 C6.5 17.3 6.9 16.7 8.1 16.7 C9.3 16.7 9.7 17.3 10.8 17.3 C11.9 17.3 12.6 16.3 13.3 15.3 C14.1 14.1 14.4 13 14.4 12.9 C14.3 12.8 11.6 11.8 11.6 9.6 Z" />
              <path d="M9.7 4 C10.3 3.3 10.7 2.3 10.6 1.3 C9.7 1.3 8.7 1.9 8.1 2.6 C7.6 3.2 7.1 4.2 7.3 5.2 C8.2 5.3 9.1 4.7 9.7 4 Z" />
            </g>
            <text x="34" y="21" fill="#EDEDED" fontFamily="var(--font-ibm-mono), monospace" fontSize="10" fontWeight="600">
              Seatbelt
            </text>
            <text x="34" y="32" fill="#8ca0cc" fontFamily="var(--font-ibm-mono), monospace" fontSize="8.5">
              macOS kernel lock
            </text>
            <text x="12" y="54" fill="rgba(255,255,255,0.68)" fontFamily="var(--font-ibm-mono), monospace" fontSize="8.5">
              file-read* / write*
            </text>
            <text x="12" y="68" fill="rgba(255,255,255,0.48)" fontFamily="var(--font-ibm-mono), monospace" fontSize="8.5">
              blocks outbound net
            </text>
          </g>

          {/* Card 3: Linux Landlock */}
          <g transform="translate(312, 114)">
            <rect x="0" y="0" width="142" height="90" rx="3" fill="#0a0a0a" stroke="rgba(121,158,124,0.5)" />
            {/* Kernel padlock / Tux-inspired crest */}
            <g transform="translate(12, 12)" fill="none" stroke="#799e7c" strokeWidth="1.3">
              <rect x="2.5" y="8" width="11" height="8.5" rx="1.5" />
              <path d="M5 8 V5.5 C5 3.5 11 3.5 11 5.5 V8" />
              <circle cx="8" cy="12.2" r="1" fill="#799e7c" />
            </g>
            <text x="34" y="21" fill="#EDEDED" fontFamily="var(--font-ibm-mono), monospace" fontSize="10" fontWeight="600">
              Landlock
            </text>
            <text x="34" y="32" fill="#799e7c" fontFamily="var(--font-ibm-mono), monospace" fontSize="8.5">
              Linux kernel lock
            </text>
            <text x="12" y="54" fill="rgba(255,255,255,0.68)" fontFamily="var(--font-ibm-mono), monospace" fontSize="8.5">
              fd read/write rules
            </text>
            <text x="12" y="68" fill="rgba(255,255,255,0.48)" fontFamily="var(--font-ibm-mono), monospace" fontSize="8.5">
              seccomp + namespaces
            </text>
          </g>

          <defs>
            <marker id="os-green" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#799e7c" />
            </marker>
          </defs>
        </svg>
      </div>
      {caption && (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-white/50">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
