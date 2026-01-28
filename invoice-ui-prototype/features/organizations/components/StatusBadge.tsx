interface StatusBadgeProps {
  status:
    | "active"
    | "pending"
    | "expired"
    | "cancelled"
    | "PENDING"
    | "ACCEPTED"
    | "EXPIRED"
    | "CANCELLED";
  className?: string;
}

export default function StatusBadge({
  status,
  className = "",
}: StatusBadgeProps) {
  // Normalize status to lowercase for internal use
  const normalizedStatus = status.toLowerCase() as
    | "active"
    | "pending"
    | "expired"
    | "cancelled";

  const statusConfig = {
    active: {
      label: "Active",
      bgColor: "bg-green-100",
      textColor: "text-green-800",
    },
    pending: {
      label: "Pending",
      bgColor: "bg-yellow-100",
      textColor: "text-yellow-800",
    },
    expired: {
      label: "Expired",
      bgColor: "bg-gray-100",
      textColor: "text-gray-800",
    },
    cancelled: {
      label: "Cancelled",
      bgColor: "bg-red-100",
      textColor: "text-red-800",
    },
  };

  const config = statusConfig[normalizedStatus] || statusConfig.pending;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bgColor} ${config.textColor} ${className}`}
    >
      {config.label}
    </span>
  );
}
