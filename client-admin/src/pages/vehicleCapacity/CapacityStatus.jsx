import React from "react";

export default function CapacityStatus({ used = 0, total = 0 }) {
  const percentage =
    total > 0 ? Math.round((used / total) * 100) : 0;

  const status =
    percentage >= 100
      ? "Full"
      : percentage >= 80
      ? "Limited"
      : "Available";

  const statusStyles = {
    Available: {
      badge: "bg-green-50 text-green-700",
      dot: "bg-green-500",
      bar: "bg-green-500",
    },
    Limited: {
      badge: "bg-orange-50 text-[#f97316]",
      dot: "bg-[#f97316]",
      bar: "bg-[#f97316]",
    },
    Full: {
      badge: "bg-red-50 text-red-700",
      dot: "bg-red-500",
      bar: "bg-red-500",
    },
  };

  const currentStyle = statusStyles[status];

  return (
    <div className="flex min-w-[110px] flex-col gap-2">
      <span
        className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${currentStyle.badge}`}
      >
        <span
          className={`h-2 w-2 rounded-full ${currentStyle.dot}`}
        />
        {status}
      </span>

      <div className="flex items-center gap-2">
        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#f4f6fa]">
          <div
            className={`h-full rounded-full transition-all duration-300 ${currentStyle.bar}`}
            style={{
              width: `${Math.min(percentage, 100)}%`,
            }}
          />
        </div>

        <span className="text-xs font-medium text-[#6b7280]">
          {percentage}%
        </span>
      </div>
    </div>
  );
}