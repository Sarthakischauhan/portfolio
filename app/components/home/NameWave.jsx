/** The name speaks: hovering sends a pulse of weight through the letters. CSS only. */
export default function NameWave({ children }) {
  return (
    <span className="name-wave">
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {Array.from(children).map((char, i) => (
          <span key={i} className="name-wave-letter" style={{ "--i": i }}>
            {char}
          </span>
        ))}
      </span>
    </span>
  );
}
