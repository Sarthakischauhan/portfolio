"use client";

import { useRef } from "react";

/** A list with one highlight that glides to the row under the pointer. */
export default function HoverList({ children }) {
  const highlight = useRef(null);

  const onPointerOver = (e) => {
    if (e.pointerType === "touch") return;
    const row = e.target.closest("li");
    const el = highlight.current;
    if (!row || !el) return;
    // Appear in place on entry; only glide between rows
    if (el.dataset.on !== "true") {
      el.style.transition = "opacity 150ms";
    } else {
      el.style.transition = "";
    }
    el.style.transform = `translateY(${row.offsetTop}px)`;
    el.style.height = `${row.offsetHeight}px`;
    el.dataset.on = "true";
  };

  const onPointerLeave = () => {
    highlight.current.dataset.on = "false";
  };

  return (
    <div className="relative flex-1" onPointerOver={onPointerOver} onPointerLeave={onPointerLeave}>
      <span ref={highlight} aria-hidden="true" className="row-highlight" />
      <ul className="relative grid h-full auto-rows-fr divide-y divide-ink/[0.08] border-y border-ink/[0.08]">{children}</ul>
    </div>
  );
}
