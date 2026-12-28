function Badge({ variant = "neutral", children }) {
  const variants = {
    success: "bg-income-subtle text-income-text",
    warning: "bg-warning-subtle text-warning-text",
    danger: "bg-expense-subtle text-expense-text",
    neutral: "bg-surface-secondary text-text-secondary",
  };

  const variantClasses = variants[variant] || variants.neutral;

  return (
    <span
      className={`
        inline-flex
        items-center
        rounded-full
        px-2
        py-1
        text-xs
        font-medium
        ${variantClasses}
      `}
    >
      {children}
    </span>
  );
}

export default Badge;