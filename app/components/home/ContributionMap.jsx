"use client";

import { useEffect, useMemo, useState } from "react";
import { CONTRIBUTIONS_URL } from "../../lib/contributions";

// One ink, five strengths. The ink itself changes with the theme.
const STRENGTH = [0.07, 0.28, 0.5, 0.74, 1];
const WEEKS = 26;
const CELL = 10;
const GAP = 2;

// The last six months, starting on a Sunday so every column is a whole week
const recent = (days) => {
  if (!days.length) return days;
  const today = new Date(`${days[days.length - 1].date}T00:00:00Z`).getUTCDay();
  return days.slice(-(WEEKS * 7 - 6 + today));
};

const utc = (date, options) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });

export default function ContributionMap({ initialDays }) {
  const [days, setDays] = useState(() => recent(initialDays));
  const [active, setActive] = useState(null);

  // The build could not reach the service, so ask once from the browser
  useEffect(() => {
    if (initialDays.length) return undefined;
    const request = new AbortController();
    fetch(CONTRIBUTIONS_URL, { signal: request.signal })
      .then((response) => (response.ok ? response.json() : { contributions: [] }))
      .then((data) => setDays(recent(data.contributions ?? [])))
      .catch(() => {});
    return () => request.abort();
  }, [initialDays]);

  const { offset, weeks, total, months } = useMemo(() => {
    if (!days.length) return { total: 0 };
    const start = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
    const byMonth = new Map();
    for (const { date, count } of days) {
      const month = date.slice(0, 7);
      byMonth.set(month, (byMonth.get(month) ?? 0) + count);
    }
    return {
      offset: start,
      weeks: Math.ceil((start + days.length) / 7),
      total: days.reduce((sum, day) => sum + day.count, 0),
      months: [...byMonth],
    };
  }, [days]);

  if (!total) return null;

  // Read the day from the position, so the gaps between cells count too
  const point = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const week = Math.floor(((event.clientX - box.left) / box.width) * weeks);
    const weekday = Math.floor(((event.clientY - box.top) / box.height) * 7);
    const index = week * 7 + weekday - offset;
    setActive(days[index] ? index : null);
  };

  const day = active === null ? null : days[active];

  return (
    <section aria-labelledby="contributions" className="mt-10">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id="contributions" className="font-semibold">
          Contributions
        </h2>
        <p className="text-ink/65">
          {day
            ? `${day.count.toLocaleString("en-US")} on ${utc(day.date, { month: "short", day: "numeric" })}`
            : `${total.toLocaleString("en-US")} in the last 6 months`}
        </p>
      </div>
      <svg
        viewBox={`0 0 ${weeks * CELL - GAP} ${7 * CELL - GAP}`}
        className="block w-full overflow-visible"
        aria-hidden="true"
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={() => setActive(null)}
      >
        <rect width="100%" height="100%" fill="transparent" />
        {days.map(({ date, level }, index) => {
          const slot = index + offset;
          return (
            <rect
              key={date}
              x={Math.floor(slot / 7) * CELL}
              y={(slot % 7) * CELL}
              width={CELL - GAP}
              height={CELL - GAP}
              rx="1.5"
              fill={`rgb(var(--ink) / ${STRENGTH[level]})`}
              stroke={index === active ? "rgb(var(--ink))" : "none"}
              strokeWidth="1.5"
            />
          );
        })}
      </svg>
      <p aria-hidden="true" className="mt-2 flex justify-between text-[13px] text-ink/65">
        <span>{utc(days[0].date, { month: "short", year: "numeric" })}</span>
        <span>{utc(days[days.length - 1].date, { month: "short", year: "numeric" })}</span>
      </p>
      <ul className="sr-only">
        {months.map(([month, count]) => (
          <li key={month}>
            {utc(`${month}-01`, { month: "long", year: "numeric" })}: {count}
          </li>
        ))}
      </ul>
    </section>
  );
}
