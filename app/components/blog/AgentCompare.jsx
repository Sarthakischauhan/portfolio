const ROWS = [
  ["Tools", "read, edit, search, shell, web search", "look at page, click, type, scroll"],
  ["Prompt", "\u201cyou\u2019re working in this repo\u201d", "\u201cyou\u2019re operating this web page\u201d"],
  ["Policies", "ask before writes and commands", "step limit, http(s) only"],
  ["Extras", "memory, sessions, terminal UI", "none needed"],
];

export default function AgentCompare() {
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full border-collapse text-left text-xs leading-relaxed">
        <thead className="bg-white/[0.04] text-white">
          <tr>
            <th className="w-24 px-3 py-2 font-medium" aria-label="Part" />
            <th className="px-3 py-2 font-medium">💻 Coding agent</th>
            <th className="px-3 py-2 font-medium">🌐 Browser agent</th>
          </tr>
        </thead>
        <tbody className="text-white/75">
          {ROWS.map(([label, coding, browser]) => (
            <tr key={label} className="border-t border-white/10">
              <th className="px-3 py-2 font-medium text-[#cda059]">{label}</th>
              <td className="px-3 py-2">{coding}</td>
              <td className="px-3 py-2">{browser}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
