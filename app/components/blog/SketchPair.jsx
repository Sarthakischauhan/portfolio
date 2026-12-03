// Two sketches side by side on wide screens, stacked on phones.
export default function SketchPair({ children }) {
  return <div className="not-prose my-8 grid items-start gap-4 sm:grid-cols-2 [&_figure]:my-0">{children}</div>;
}
