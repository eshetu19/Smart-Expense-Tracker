
function Loader({
  size = "md",
  label = "Loading...",
  fullScreen = false,
  className = "",
  ...props
}) {
  const sizes = {
    sm: "h-4 w-4 border-2",
    md: "h-6 w-6 border-[3px]",
    lg: "h-10 w-10 border-4",
    xl: "h-12 w-12 border-4",
  };

  const sizeClasses = sizes[size] || sizes.md;

  return (
    <div
      className={`
        flex
        flex-col
        items-center
        justify-center
        gap-3
        ${fullScreen ? "min-h-screen w-full" : "w-full"}
        ${className}
      `}
      role="status"
      aria-live="polite"
      aria-label={label}
      {...props}
    >
      <div
        aria-hidden="true"
        className={`
          animate-spin
          rounded-full
          border-solid
          border-border-default
          border-t-navy-900
          ${sizeClasses}
        `}
      />

      {label && (
        <span className="text-sm text-text-secondary">
          {label}
        </span>
      )}
    </div>
  );
}

export default Loader;
