const linkClass =
  "font-medium text-white underline decoration-white/30 underline-offset-[0.18em] transition-colors duration-200 hover:decoration-white/70";

export default function HomeBio() {
  return (
    <header className="space-y-2.5 text-sm leading-relaxed text-white/75 sm:text-[15px]">
      <p>
        I’m Sarthak. I build voice agents at{" "}
        <a
          href="https://www.tesla.com"
          target="_blank"
          rel="noopener noreferrer"
          className={`home-tesla-link ${linkClass}`}
        >
          Tesla
        </a>
        . Outside work, I built{" "}
        <a href="/projects/symphony-harness" className={linkClass}>Symphony</a>{" "}
        to write code in my terminal.
        Its Python runtime also powers a voice assistant and a code reviewer that’s{" "}
        <a href="https://github.com/Sarthakischauhan/garmrr/pull/9#discussion_r4998670813" className={linkClass}>flagged a bug in its own retry logic</a>.
      </p>
      <p>
        Get in touch by{" "}
        <a href="mailto:sarthakchauhann@gmail.com" className={linkClass}>
          email
        </a>{" "}
        or on{" "}
        <a
          href="https://x.com/sarchauhann"
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          X
        </a>{" "}
        ·{" "}
        <a href="https://github.com/Sarthakischauhan" className={linkClass}>GitHub</a>{" "}
        ·{" "}
        <a href="https://www.linkedin.com/in/sarthakchauhan01/" className={linkClass}>LinkedIn</a>{" "}
        ·{" "}
        <a
          href="/Resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          Resume
        </a>
      </p>
    </header>
  );
}
