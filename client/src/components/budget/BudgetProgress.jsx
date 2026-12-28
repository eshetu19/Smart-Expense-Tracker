
function formatCurrency(cents, currency) {
  const amount = Number(cents || 0) / 100;

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function BudgetProgress({
  spentCents = 0,
  amountCents = 0,
  remainingCents = 0,
  percentUsed = 0,
  currency = "ETB",
  isOverBudget = false,
  isAlert = false,
}) {
  const spent = Number(spentCents) || 0;
  const allocated = Number(amountCents) || 0;
  const percentage = Math.max(0, Number(percentUsed) || 0);
  const progressWidth = Math.min(percentage, 100);

  const progressColor = isOverBudget
    ? "bg-expense"
    : isAlert
      ? "bg-warning"
      : "bg-income";

  const percentageColor = isOverBudget
    ? "text-expense-text"
    : isAlert
      ? "text-warning-text"
      : "text-income-text";

  const remaining = Math.max(0, Number(remainingCents) || 0);
  const overspent = Math.max(0, spent - allocated);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-text-primary tabular-nums">
          {formatCurrency(spent, currency)}
        </p>

        <p className="text-sm text-text-secondary tabular-nums">
          of {formatCurrency(allocated, currency)}
        </p>
      </div>

      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-surface-secondary"
        role="progressbar"
        aria-label="Budget spending progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(percentage, 100)}
        aria-valuetext={`${percentage}% used`}
      >
        <div
          className={`h-full rounded-full transition-all duration-200 ${progressColor}`}
          style={{ width: `${progressWidth}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`text-xs font-medium ${percentageColor}`}>
          {isOverBudget
            ? `Over budget by ${formatCurrency(overspent, currency)}`
            : spent >= allocated
              ? "Budget limit reached"
              : isAlert
                ? "Alert threshold reached"
                : `${formatCurrency(remaining, currency)} remaining`}
        </p>

        <p className={`text-xs font-semibold tabular-nums ${percentageColor}`}>
          {percentage}% used
        </p>
      </div>
    </div>
  );
}

export default BudgetProgress;
