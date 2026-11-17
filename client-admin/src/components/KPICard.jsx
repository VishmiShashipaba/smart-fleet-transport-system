const toneStyles = {
  teal: 'border-cyan-100 bg-cyan-50 text-cyan-700',
  blue: 'border-blue-100 bg-blue-50 text-blue-700',
  amber: 'border-amber-100 bg-amber-50 text-amber-700',
  red: 'border-red-100 bg-red-50 text-red-700',
};

export default function KPICard({ label, value, note, tone = 'teal', icon }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">{label}</p>
        <span className={`rounded-lg border px-2 py-1 text-sm ${toneStyles[tone]}`}>
          {icon}
        </span>
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-800">{value}</p>
      <p className={`mt-2 text-xs font-medium ${toneStyles[tone].split(' ').at(-1)}`}>{note}</p>
    </article>
  );
}
