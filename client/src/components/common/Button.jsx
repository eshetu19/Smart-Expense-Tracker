
function Button({
  variant = "primary",
  size = "md",
  children,
  className = "",
  disabled = false,
  loading = false,
  type = "button",
  ...props
}) {
  const variants = {
    primary:
      "bg-navy-900 text-white hover:bg-navy-800",

    secondary:
      "border border-border-default bg-surface text-navy-900 hover:bg-canvas",

    danger:
      "bg-expense text-white hover:bg-expense-dark",
  };

  const sizes = {
    sm: "px-3 py-2 text-xs",
    md: "px-4 py-2.5 text-sm",
    lg: "px-5 py-3 text-base",
  };

  const variantClasses = variants[variant] || variants.primary;
  const sizeClasses = sizes[size] || sizes.md;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`
        inline-flex
        items-center
        justify-center
        gap-2
        rounded-default
        font-medium
        transition-colors
        duration-150
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-navy-900
        focus-visible:ring-offset-2
        disabled:cursor-not-allowed
        disabled:opacity-50
        ${variantClasses}
        ${sizeClasses}
        ${className}
      `}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}

      {children}
    </button>
  );
}

export default Button;
