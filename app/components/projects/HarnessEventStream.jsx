// A static picture of one harness run: the ordered events a subscriber sees.
const rows = [
  { seq: 1, type: "run_started", detail: "tools: read_text" },
  { seq: 2, type: "turn_started", detail: "turn 0" },
  { seq: 3, type: "tool_call_started", detail: "read_text" },
  { seq: 4, type: "tool_call_arguments", detail: '{"path": "README.md"}' },
  { seq: 5, type: "tool_execution_started", detail: "read_text", tone: "tool" },
  { seq: 6, type: "tool_execution_completed", detail: "1.8 kB · 4ms", tone: "tool" },
  { seq: 7, type: "turn_started", detail: "turn 1" },
  { seq: 8, type: "text_delta", detail: "“Symphony is an open-source…”", tone: "text" },
  { seq: 9, type: "usage", detail: "2,412 in · 96 out" },
  { seq: 10, type: "run_completed", detail: "2 turns · 1 tool call", tone: "done" },
];

const toneClass = {
  tool: "text-amber-200/80",
  text: "text-white/85",
  done: "text-emerald-300/80",
};

export default function HarnessEventStream() {
  return (
    <figure className="min-w-0 space-y-3">
      <div className="overflow-hidden rounded-lg plate border border-white/10 bg-[#0d0d0d]">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 font-mono text-[11px] text-white/45">
          <span>harness.run(&quot;Summarize README.md&quot;)</span>
          <span aria-hidden="true">sink</span>
        </div>
        <ol className="divide-y divide-white/[0.06] font-mono text-[11px] leading-relaxed">
          {rows.map((row) => (
            <li key={row.seq} className="grid grid-cols-[2rem_minmax(0,11.5rem)_minmax(0,1fr)] items-baseline gap-x-3 px-4 py-1.5 max-sm:grid-cols-[1.5rem_minmax(0,1fr)]">
              <span className="text-white/25 tabular-nums">{String(row.seq).padStart(2, "0")}</span>
              <span className={`truncate ${toneClass[row.tone] || "text-white/60"}`}>{row.type}</span>
              <span className="truncate text-white/40 max-sm:col-start-2">{row.detail}</span>
            </li>
          ))}
        </ol>
      </div>
      <figcaption className="text-[11px] leading-relaxed tracking-wide text-ink/60">An example run, as a subscriber sees it. Every event also carries the run and session ids, a sequence number, and a timestamp.</figcaption>
    </figure>
  );
}
