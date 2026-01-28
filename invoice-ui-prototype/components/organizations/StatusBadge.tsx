interface StatusBadgeProps {
  status: "active" | "pending" | "expired" | "cancelled";
  className?: string;
}

export default function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const statusConfig = {
    active: {
      label: "Activo",
      bgColor: "bg-green-100",
      textColor: "text-green-800",
    },
    pending: {
      label: "Pendiente",
      bgColor: "bg-yellow-100",
      textColor: "text-yellow-800",
    },
    expired: {
      label: "Expirado",
      bgColor: "bg-gray-100",
      textColor: "text-gray-800",
    },
    cancelled: {
      label: "Cancelado",
      bgColor: "bg-red-100",
      textColor: "text-red-800",
    },
  };

  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bgColor} ${config.textColor} ${className}`}
    >
      {config.label}
    </span>
  );
}

