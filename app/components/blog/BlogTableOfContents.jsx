"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function collectHeadings(container) {
  if (!container) return [];
  const raw = Array.from(container.querySelectorAll("h1, h2")).filter((el) => {
    if (el.closest("header")) return false;
    if (el.closest(".not-prose")) return false;
    return Boolean(el.textContent?.trim());
  });

  if (raw.length === 0) return [];

  const minLevel = Math.min(...raw.map((el) => Number(el.tagName.slice(1))));
  const seen = new Set();

  return raw.map((el, idx) => {
    const label = el.textContent.replace(/\s+/g, " ").trim();
    let id = el.id?.trim() || slugify(label) || `section-${idx + 1}`;
    let candidate = id;
    let n = 2;
    while (seen.has(candidate)) {
      candidate = `${id}-${n++}`;
    }
    seen.add(candidate);
    if (el.id !== candidate) {
      el.id = candidate;
    }
    el.style.scrollMarginTop = "5.5rem";

    return {
      id: candidate,
      label,
      level: Number(el.tagName.slice(1)) - minLevel,
    };
  });
}

export default function BlogTableOfContents({ containerId = "blog-article" }) {
  const [items, setItems] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [indicator, setIndicator] = useState({ top: 0, height: 0, ready: false });

  const listRef = useRef(null);
  const linkRefs = useRef(new Map());
  const lockUntilRef = useRef(0);

  // Ensure route navigations without a hash land cleanly at the top of the page
  useEffect(() => {
    if (window.location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const raf = window.requestAnimationFrame(() => {
      if (!window.location.hash) {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [containerId]);

  useEffect(() => {
    const container = document.getElementById(containerId);
    if (!container) return;

    const scan = () => {
      const next = collectHeadings(container);
      setItems((prev) => {
        if (
          prev.length === next.length &&
          prev.every((p, i) => p.id === next[i].id && p.label === next[i].label)
        ) {
          return prev;
        }
        return next;
      });
    };

    scan();

    const observer = new MutationObserver(scan);
    observer.observe(container, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, [containerId]);

  useEffect(() => {
    if (items.length === 0) return;

    let raf = 0;

    const updateActive = () => {
      raf = 0;
      if (performance.now() < lockUntilRef.current) return;

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveId(items[items.length - 1].id);
        return;
      }

      const threshold = 136;
      let current = items[0].id;
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = item.id;
        } else {
          break;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  // Measure active link position so the single white indicator glides smoothly
  useLayoutEffect(() => {
    const updateIndicator = () => {
      const link = linkRefs.current.get(activeId);
      const list = listRef.current;
      if (!link || !list) return;
      const top = link.offsetTop + 4;
      const height = Math.max(12, link.offsetHeight - 8);
      setIndicator({ top, height, ready: true });
    };

    updateIndicator();

    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(updateIndicator);
    ro.observe(list);
    return () => ro.disconnect();
  }, [activeId, items]);

  if (items.length < 2) return null;

  const handleClick = (e, id) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    lockUntilRef.current = performance.now() + (reduced ? 0 : 700);
    setActiveId(id);
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <aside
      aria-label="Jump to"
      className="not-prose pointer-events-auto hidden min-[1100px]:block absolute inset-y-0 right-full mr-12 w-52 font-geist"
    >
      <nav className="sticky top-20 max-h-[calc(100dvh-7rem)] overflow-y-auto no-scrollbar">
        <p className="mb-3 text-[11px] font-medium text-white/35">
          Jump to
        </p>
        <div className="relative border-l border-white/[0.08]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-px top-0 w-[1.5px] rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.35)] motion-reduce:transition-none"
            style={{
              transform: `translate3d(0, ${indicator.top}px, 0)`,
              height: `${indicator.height}px`,
              opacity: indicator.ready ? 1 : 0,
              transition:
                "transform 340ms cubic-bezier(0.22, 1, 0.36, 1), height 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease",
            }}
          />
          <ul ref={listRef} className="flex flex-col">
            {items.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    ref={(el) => {
                      if (el) linkRefs.current.set(item.id, el);
                      else linkRefs.current.delete(item.id);
                    }}
                    href={`#${item.id}`}
                    onClick={(e) => handleClick(e, item.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={`block py-1.5 pr-2 text-xs leading-snug transition-colors duration-300 ease-out ${
                      item.level > 0 ? "pl-5" : "pl-3"
                    } ${
                      isActive
                        ? "font-medium text-white"
                        : "text-white/40 hover:text-white/80"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </aside>
  );
}
