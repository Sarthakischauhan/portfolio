"use client";

import { useEffect, useRef, useState } from "react";

// A real exchange from the Osmo capture in public/blog/osmo.webp, trimmed to fit.
const QUESTION = "What’s eating the most time between me finishing a sentence and hearing you?";
const ANSWER = "Mostly end-of-turn detection. A shorter silence window saves the most.";
// The wait it describes: about 500 ms of silence, then 300 ms to first audio
const PAUSE = 800;
const WORD = 130;
const HOLD = 3200;

const BARS = Array.from({ length: 41 }, (_, i) => {
  const envelope = Math.sin((Math.PI * (i + 1)) / 42);
  return 0.2 + envelope * Math.abs(Math.sin(i * 2.4) * 0.6 + Math.sin(i * 0.9) * 0.4);
});

/** Tap the orb and it plays one turn of a conversation. */
export default function OsmoDemo() {
  const [phase, setPhase] = useState("idle"); // idle | listening | thinking | speaking
  const [words, setWords] = useState(0);
  const timers = useRef([]);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clear, []);

  const toggle = () => {
    clear();
    setWords(0);
    if (phase !== "idle") {
      setPhase("idle");
      return;
    }
    const at = (ms, fn) => timers.current.push(setTimeout(fn, ms));
    const speak = (text, start) => {
      const count = text.split(" ").length;
      for (let i = 1; i <= count; i++) at(start + i * WORD, () => setWords(i));
      return start + count * WORD;
    };

    setPhase("listening");
    const asked = speak(QUESTION, 200);
    at(asked, () => setPhase("thinking"));
    const reply = asked + PAUSE;
    at(reply, () => {
      setWords(0);
      setPhase("speaking");
    });
    const done = speak(ANSWER, reply);
    at(done + HOLD, () => {
      setPhase("idle");
      setWords(0);
    });
  };

  const text = phase === "speaking" ? ANSWER : QUESTION;

  return (
    <div
      data-phase={phase}
      className="osmo flex h-full w-full flex-col items-center justify-between rounded-xl bg-white px-5 py-5 text-center"
    >
      <button
        type="button"
        onClick={toggle}
        aria-label={phase === "idle" ? "Play an Osmo conversation" : "Stop the Osmo conversation"}
        className="osmo-orb mt-1 h-[72px] w-[72px] shrink-0 rounded-full sm:h-24 sm:w-24"
      />
      <div aria-hidden="true" className="flex h-7 items-center gap-[2px]">
        {BARS.map((h, i) => (
          <span key={i} className="osmo-bar" style={{ height: `${Math.round(h * 100)}%`, "--d": `${(i * 137) % 700}ms` }} />
        ))}
      </div>
      <p className="flex h-10 max-w-[19rem] items-center text-[13px] leading-5 text-ink/80 sm:text-sm sm:leading-5">
        {phase === "idle" ? (
          <span className="text-ink/60">Tap the orb to talk</span>
        ) : (
          <>
            <span className="sr-only">{text}</span>
            <span aria-hidden="true">
              {text.split(" ").map((word, i) => (
                <span key={`${phase === "speaking"}${i}`} className={`transition-opacity duration-300 ${i < words ? "" : "opacity-0"}`}>
                  {word}{" "}
                </span>
              ))}
            </span>
          </>
        )}
      </p>
    </div>
  );
}
