// Small parts shared by Hansani's Booking Status and Booking History pages.
// (Her own sidebar and top bar were removed in the Sprint 3 integration,
//  because the team layout already has them.)

export function BookingBadge({ status }) {
  const styles = {
    Confirmed: "bg-emerald-50 text-emerald-700",
    Completed: "bg-emerald-50 text-emerald-700",
    "Waiting for Approval": "bg-amber-50 text-amber-700",
    Pending: "bg-amber-50 text-amber-700",
    "On the Way": "bg-blue-50 text-blue-700",
    "Needs Vehicle": "bg-red-50 text-red-600",
    Rejected: "bg-red-50 text-red-600",
    Cancelled: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      <span className="h-2 w-2 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function StatCard({
  label,
  value,
  note,
  noteColor = "text-blue-600",
}) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <p className="text-xs font-medium tracking-wide text-gray-400">
        {label}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-3xl font-bold text-[#203542]">{value}</h3>
        <span className={`text-xs ${noteColor}`}>{note}</span>
      </div>
    </div>
  );
}
