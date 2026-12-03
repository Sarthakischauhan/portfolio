"use client";

import { CodeMarkdown } from "@sarchauhan/code-markdown";
import { portfolioTheme } from "@/app/styles/portfolioTheme";

// Highlighted code for MDX posts. Pass the source as a template string.
export default function Code({ children, language = "python", highlight = [] }) {
  return (
    <div className="not-prose my-5 lg:-mx-24 overflow-hidden rounded-lg border border-white/10 text-[12.5px]">
      <CodeMarkdown language={language} theme={portfolioTheme} highlightLines={highlight} showLanguage={false}>
        {String(children).trim()}
      </CodeMarkdown>
    </div>
  );
}
