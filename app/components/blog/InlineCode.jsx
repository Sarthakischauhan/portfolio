const InlineCode = ({ children }) => {
  return (
    <code className="bg-ink/[0.06] text-ink px-1.5 py-0.5 rounded-sm text-sm font-mono">
      {children}
    </code>
  );
};

export default InlineCode; 