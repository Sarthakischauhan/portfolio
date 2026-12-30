"use client";

import { useState } from "react";

// One spoken sentence, in milliseconds. The pauses between the phrases are what make it hard.
const PHRASES = [
  { text: "A table", from: 0, to: 950 },
  { text: "for, um,", from: 1230, to: 1800 },
  { text: "four people", from: 2420, to: 3120 },
];
// What the agent says if it starts after each phrase
const REPLIES = ["Sure, what day?", "Sorry, for how many?", "Done, four people."];
const REPLY_MS = 900;
const LENGTH = 5040;
const STEP = 60;

const percent = (ms) => `${(ms / LENGTH) * 100}%`;

/** A speech-like height from 0 to 1 that fades at both ends of a phrase. */
const loudness = (ms, from, to) => {
  const edge = Math.min(1, (ms - from + STEP) / 150, (to - ms + STEP) / 150);
  const wobble = 0.55 + 0.3 * Math.sin(ms / 47) + 0.25 * Math.sin(ms / 109 + 1);
  return Math.round(Math.max(0.18, Math.min(1, wobble * edge)) * 100) / 100;
};

function Wave({ from, to, cutAt = Infinity, className }) {
  const bars = [];
  for (let ms = from; ms < to; ms += STEP) bars.push(ms);
  return bars.map((ms) => (
    <i
      key={ms}
      className={`tuner-bar ${className} ${ms >= cutAt ? "opacity-20" : ""}`}
      style={{
        left: percent(ms),
        width: percent(STEP * 0.55),
        height: `${loudness(ms, from, to) * 100}%`,
        animationDelay: `${ms}ms`,
      }}
    />
  ));
}

export default function TurnTuner() {
  const [wait, setWait] = useState(500);
  const [run, setRun] = useState(0);

  // The agent speaks after the first silence at least as long as the wait
  const heard = PHRASES.findIndex(
    ({ to }, index) => (PHRASES[index + 1]?.from ?? Infinity) - to >= wait
  );
  const silentFrom = PHRASES[heard].to;
  const replyAt = silentFrom + wait;
  const finished = heard === PHRASES.length - 1;

  let verdict = "Lets you finish.";
  if (!finished) verdict = "Cuts you off.";
  else if (wait >= 800) verdict = "Polite, but slow.";

  const replay = () => setRun((n) => n + 1);

  return (
    <section aria-labelledby="tuner" className="mt-10">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="tuner" className="font-semibold">
          When should a voice AI reply?
        </h2>
        <button
          type="button"
          onClick={replay}
          aria-label="Replay the conversation"
          className="-my-2 py-2 text-ink/65 transition-colors hover:text-ink"
        >
          Replay
        </button>
      </div>

      {/* A new key restarts the animation, which runs in real time */}
      <div key={run} aria-hidden="true" className="relative mt-5 text-[12px] leading-5 sm:text-[13px]">
        <div className="relative h-11">
          {PHRASES.map(({ text, from, to }) => (
            <Wave key={text} from={from} to={to} cutAt={replyAt} className="bg-ink/45" />
          ))}
        </div>
        <div className="relative h-5">
          {PHRASES.map(({ text, from }) => (
            <span
              key={text}
              className={`tuner-word absolute whitespace-nowrap ${from >= replyAt ? "text-ink/45 line-through" : "text-ink/65"}`}
              style={{ left: percent(from), animationDelay: `${from}ms` }}
            >
              {text}
            </span>
          ))}
        </div>

        <div className="relative mt-3 h-11">
          <span
            className="tuner-wait absolute top-1/2 h-px bg-ink/45"
            style={{
              left: percent(silentFrom),
              width: percent(wait),
              animationDelay: `${silentFrom}ms`,
              animationDuration: `${wait}ms`,
            }}
          />
          <Wave key={replyAt} from={replyAt} to={replyAt + REPLY_MS} className="bg-ink" />
        </div>
        <div className="relative h-5">
          <span
            className="tuner-word absolute whitespace-nowrap font-semibold"
            style={{
              // The last reply sits near the edge, so it lines up with the end of its wave
              ...(finished ? { right: percent(LENGTH - replyAt - REPLY_MS) } : { left: percent(replyAt) }),
              animationDelay: `${replyAt}ms`,
            }}
          >
            {REPLIES[heard]}
          </span>
        </div>
      </div>

      <input
        type="range"
        min="200"
        max="1000"
        step="50"
        value={wait}
        onChange={(event) => setWait(Number(event.target.value))}
        onPointerUp={replay}
        onKeyUp={(event) => event.key !== "Tab" && replay()}
        aria-label="How long the agent waits in silence before it answers"
        aria-valuetext={`${wait} milliseconds. ${verdict}`}
        className="tuner-range mt-3"
      />
      <p className="flex justify-between gap-4">
        <span>{verdict}</span>
        <span className="shrink-0 tabular-nums text-ink/65">Waits {wait} ms</span>
      </p>
    </section>
  );
}
