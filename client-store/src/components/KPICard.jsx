
const toneStyles = {
  teal: "border-cyan-100 bg-cyan-50 text-[#0e7490]",
  blue: "border-cyan-100 bg-[#cffafe] text-[#083344]",
  amber: "border-cyan-100 bg-cyan-50 text-[#0e7490]",
  red: "border-cyan-100 bg-cyan-50 text-[#083344]",
};

export default function KPICard({ label, value, note, tone = "teal", icon }) {
  return (
    <article className="rounded-xl border border-cyan-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#64748b]">
          {label}
        </p>

        <span className={`rounded-lg border px-2 py-1 text-sm ${toneStyles[tone] || toneStyles.teal}`}>
          {icon}
        </span>
      </div>

      <p className="mt-2 text-3xl font-bold tracking-tight text-[#083344]">
        {value}
      </p>

      <p className={`mt-2 text-xs font-medium ${toneStyles[tone]?.split(" ").at(-1) || "text-[#0e7490]"}`}>
        {note}
      </p>
    </article>
  );
}
