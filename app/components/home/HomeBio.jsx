export default function HomeBio() {
  return (
    <header className="text-sm leading-relaxed text-white/75 text-pretty sm:text-[15px]">
      <p>
        Hi, I am an engineer and a tech tinkerer. I work at{" "}
        <a
          href="https://www.tesla.com"
          target="_blank"
          rel="noopener noreferrer"
          className="home-tesla-link font-medium text-white underline decoration-white/30 underline-offset-[0.18em] transition-colors duration-200 hover:decoration-white/70"
        >
          Tesla
        </a>{" "}
        building AI agents, web interfaces, and evals — including an internal
        coding agent adopted by 800+ engineers. Here&apos;s my{" "}
        <a
          href="/Resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-white underline decoration-white/30 underline-offset-[0.18em] transition-colors duration-200 hover:decoration-white/70"
        >
          resume
        </a>
        .
      </p>
    </header>
  );
}
