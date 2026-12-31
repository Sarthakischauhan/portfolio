"use client";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ className = "" }) {
  const toggle = (e) => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch {
        // Storage can be blocked; the choice then lasts for this page view
      }
    };

    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }

    // The new theme opens from the button
    const box = e.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document
      .startViewTransition(() => apply())
      .ready.then(() => {
        root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
        );
      })
      .catch(() => {});
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark theme"
      className={`grid h-11 w-11 shrink-0 place-items-center text-ink/65 transition hover:text-ink active:scale-90 ${className}`}
    >
      <Moon aria-hidden="true" strokeWidth={1.75} className="h-[18px] w-[18px] dark:hidden" />
      <Sun aria-hidden="true" strokeWidth={1.75} className="hidden h-[18px] w-[18px] dark:block" />
    </button>
  );
}
