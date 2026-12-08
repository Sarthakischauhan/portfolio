const linkClass =
  "font-medium text-white underline decoration-white/30 underline-offset-[0.18em] transition-colors duration-200 hover:decoration-white/70";

export default function HomeBio() {
  return (
    <header className="space-y-2.5 text-sm leading-relaxed text-white/75 sm:text-[15px]">
      <p>
        Hi, I am an engineer and a student of computer science. I work at{" "}
        <a
          href="https://www.tesla.com"
          target="_blank"
          rel="noopener noreferrer"
          className={`home-tesla-link ${linkClass}`}
        >
          Tesla
        </a>
        , building voice AI agents and digital experiences.
      </p>
      <p>
        If you have a tougher problem for me to solve, hit me up via{" "}
        <a href="mailto:sarthakchauhann@gmail.com" className={linkClass}>
          email
        </a>{" "}
        or ping me on{" "}
        <a
          href="https://x.com/sarchauhann"
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          X
        </a>{" "}
        (formerly known as Twitter). Check out my{" "}
        <a
          href="/Resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          resume
        </a>
        .
      </p>
    </header>
  );
}
