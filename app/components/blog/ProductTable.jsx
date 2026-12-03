const ROWS = [
  {
    product: "Symphony Code",
    shared: "Loop, compaction, hooks, events",
    changes: "File/shell tools, workspace approvals, TUI / ACP / Web",
  },
  {
    product: "Osmo",
    shared: "Same runtime & delegation",
    changes: "Live voice, notes canvas, background research",
  },
  {
    product: "Somnia",
    shared: "Same reflection & memory loop",
    changes: "Scheduled dreaming passes, cross-agent handoffs",
  },
];

export default function ProductTable() {
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-[3px] border border-white/10 bg-[#0d0d0d]">
      <table className="w-full border-collapse text-left text-xs leading-relaxed">
        <thead>
          <tr className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-white/45">
            <th className="px-3.5 py-2.5 font-medium">Product</th>
            <th className="px-3.5 py-2.5 font-medium">Shared harness</th>
            <th className="px-3.5 py-2.5 font-medium">What changes</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10 text-white/75">
          {ROWS.map((row) => (
            <tr key={row.product}>
              <td className="px-3.5 py-2.5 font-medium text-white">{row.product}</td>
              <td className="px-3.5 py-2.5">{row.shared}</td>
              <td className="px-3.5 py-2.5">{row.changes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
