"use client";

import { useEffect, useState } from "react";

// Every demo on the page and how much of it is showing. Only the fullest one is on stage.
const demos = new Map();
let current = null;

const showing = (key) => demos.get(key)?.ratio ?? 0;

function settle() {
  let next = current;
  // The one on stage keeps its place until another shows more of itself
  for (const key of demos.keys()) if (showing(key) > showing(next)) next = key;
  if (showing(next) < 0.4) next = null;
  if (next === current) return;
  demos.get(current)?.setOnStage(false);
  demos.get(next)?.setOnStage(true);
  current = next;
}

/** Tells a demo when to load, when to play, and when it has left the screen. */
export default function useStage(ref, { onLeave }) {
  const [near, setNear] = useState(false);
  const [onStage, setOnStage] = useState(false);

  useEffect(() => {
    const key = ref.current;
    demos.set(key, { ratio: 0, setOnStage });

    // Load one screen ahead, so the demo is ready on arrival
    const loading = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), {
      rootMargin: "100% 0px",
    });
    const watching = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        demos.get(key).ratio = entry.intersectionRatio;
        if (!entry.isIntersecting) onLeave();
        settle();
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }
    );
    loading.observe(key);
    watching.observe(key);
    return () => {
      loading.disconnect();
      watching.disconnect();
      demos.delete(key);
      if (current === key) current = null;
    };
  }, [ref, onLeave]);

  return { near, onStage };
}
