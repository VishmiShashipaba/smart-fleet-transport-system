const KpiCard = ({ label, value, note, tone }) => (
  <div className="rounded-xl bg-white px-5 py-4 shadow-sm">
    <p className="text-[11px] font-medium uppercase tracking-widest text-slate-500">{label}</p>
    <p className="my-1 text-3xl font-bold text-[#14303f]">{value}</p>
    <p className={`text-xs font-semibold ${tone}`}>{note}</p>
  </div>
);

export default KpiCard;
