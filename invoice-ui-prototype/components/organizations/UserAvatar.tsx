interface UserAvatarProps {
  firstName?: string;
  lastName?: string;
  email?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function UserAvatar({
  firstName,
  lastName,
  email,
  size = "md",
  className = "",
}: UserAvatarProps) {
  const getInitials = () => {
    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    }
    if (firstName) {
      return firstName[0].toUpperCase();
    }
    if (email) {
      return email[0].toUpperCase();
    }
    return "?";
  };

  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
  };

  return (
    <div
      className={`inline-flex items-center justify-center rounded-full bg-gray-300 text-gray-700 font-medium ${sizeClasses[size]} ${className}`}
      title={email || `${firstName} ${lastName}`}
    >
      {getInitials()}
    </div>
  );
}

