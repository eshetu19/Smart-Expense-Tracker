
import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";

function Avatar({
  src,
  name = "",
  alt,
  size = "md",
  className = "",
  ...props
}) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [src]);

  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base",
    xl: "h-16 w-16 text-xl",
  };

  const sizeClasses = sizes[size] || sizes.md;

  const nameParts = name.trim().split(/\s+/).filter(Boolean);

  const initials = nameParts.length > 1
    ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`
    : nameParts[0]?.slice(0, 2) || "";

  const showImage = Boolean(src) && !imageError;

  return (
    <div
      className={`
        inline-flex
        shrink-0
        items-center
        justify-center
        overflow-hidden
        rounded-full
        bg-surface-secondary
        font-semibold
        text-navy-900
        ${sizeClasses}
        ${className}
      `}
      role="img"
      aria-label={alt ?? name ?? "User avatar"}
      {...props}
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setImageError(true)}
        />
      ) : initials ? (
        <span aria-hidden="true">
          {initials.toUpperCase()}
        </span>
      ) : (
        <UserRound
          aria-hidden="true"
          className="h-1/2 w-1/2"
        />
      )}
    </div>
  );
}

export default Avatar;
