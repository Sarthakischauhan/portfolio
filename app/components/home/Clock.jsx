"use client";

import { useEffect, useState } from "react";

const formatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Los_Angeles",
});

/** Bay Area time. Only the digits that change roll over. */
export default function Clock() {
  const [time, setTime] = useState(null);

  useEffect(() => {
    let timer;
    const tick = () => {
      setTime(formatter.format(new Date()).replace(/\s/g, " "));
      timer = setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    };
    tick();
    // Timers are throttled in background tabs, so catch up on return
    const onVisible = () => {
      if (document.hidden) return;
      clearTimeout(timer);
      tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  // Rendered after mount: the server's time would be stale and break hydration
  if (!time) return <span className="invisible">0:00 PM</span>;

  return (
    <time className="inline-flex whitespace-pre" aria-label={`${time}, Pacific time`}>
      {Array.from(time).map((char, i) => (
        // Keyed from the right, so 9:59 to 10:00 keeps its columns
        <span key={`${time.length - i}${char}`} aria-hidden="true" className={`clock-digit ${/\d/.test(char) ? "tabular-nums" : ""}`}>
          {char}
        </span>
      ))}
    </time>
  );
}
