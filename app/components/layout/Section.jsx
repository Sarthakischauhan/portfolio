/** A titled block. Sections own the gap above them, so every gap between blocks is the same. */
export default function Section({ id, title, action, className = "", children }) {
  return (
    <section aria-labelledby={id} className={`mt-16 flex flex-col sm:mt-20 ${className}`}>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 id={id} className="font-semibold">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}
