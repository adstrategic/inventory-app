interface RoleBadgeProps {
  role: "org_admin" | "warehouse_manager";
  className?: string;
}

export default function RoleBadge({ role, className = "" }: RoleBadgeProps) {
  const roleConfig = {
    org_admin: {
      label: "Organization Admin",
      bgColor: "bg-purple-100",
      textColor: "text-purple-800",
    },
    warehouse_manager: {
      label: "Warehouse Manager",
      bgColor: "bg-blue-100",
      textColor: "text-blue-800",
    },
  };

  const config = roleConfig[role];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bgColor} ${config.textColor} ${className}`}
    >
      {config.label}
    </span>
  );
}
