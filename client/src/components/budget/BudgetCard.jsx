
import { Pencil, Pause, Trash2 } from "lucide-react";
import BudgetProgress from "./BudgetProgress";

function formatPeriod(period) {
  const labels = {
    DAILY: "Daily",
    WEEKLY: "Weekly",
    MONTHLY: "Monthly",
    YEARLY: "Yearly",
  };

  return labels[period] || period;
}

function BudgetCard({
  budget,
  progress,
  categoryName,
  onEdit,
  onDeactivate,
  onDelete,
}) {
  const isActive = budget.isActive !== false;

  const spentCents = progress?.spentCents ?? 0;
  const remainingCents = progress?.remainingCents ?? budget.amountCents;
  const percentUsed = progress?.percentUsed ?? 0;
  const isOverBudget = progress?.isOverBudget ?? false;
  const isAlert = progress?.isAlert ?? false;

  return (
    <article className="flex h-full flex-col rounded-xl border border-border bg-surface p-5 shadow-sm">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-text-primary">
            {budget.name}
          </h3>

          <p className="mt-1 text-sm text-text-secondary">
            {categoryName || "All expenses"}
          </p>
        </div>

        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
            !isActive
              ? "bg-surface-secondary text-text-secondary"
              : isOverBudget
                ? "bg-expense/10 text-expense-text"
                : isAlert
                  ? "bg-amber-100 text-amber-800"
                  : "bg-income/10 text-income-text"
          }`}
        >
          {!isActive
            ? "Inactive"
            : isOverBudget
              ? "Over budget"
              : isAlert
                ? "Near limit"
                : "On track"}
        </span>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary">
        <span>{formatPeriod(budget.period)}</span>
        <span aria-hidden="true">•</span>
        <span>Alert at {budget.alertPercentage}%</span>
      </div>

      <BudgetProgress
        spentCents={spentCents}
        amountCents={budget.amountCents}
        remainingCents={remainingCents}
        percentUsed={percentUsed}
        currency={budget.currency}
        isOverBudget={isOverBudget}
        isAlert={isAlert}
      />

      <div className="mt-auto flex items-center justify-end gap-2 border-t border-border pt-4">
        <button
          type="button"
          onClick={() => onEdit?.(budget)}
          disabled={!isActive}
          aria-label={`Edit ${budget.name} budget`}
          title="Edit budget"
          className="rounded-lg p-2 text-text-secondary transition hover:bg-surface-secondary hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Pencil size={17} />
        </button>

        {isActive && (
          <button
            type="button"
            onClick={() => onDeactivate?.(budget)}
            aria-label={`Deactivate ${budget.name} budget`}
            title="Deactivate budget"
            className="rounded-lg p-2 text-text-secondary transition hover:bg-surface-secondary hover:text-text-primary"
          >
            <Pause size={17} />
          </button>
        )}

        <button
          type="button"
          onClick={() => onDelete?.(budget)}
          aria-label={`Delete ${budget.name} budget`}
          title="Delete budget"
          className="rounded-lg p-2 text-expense-text transition hover:bg-expense/10"
        >
          <Trash2 size={17} />
        </button>
      </div>
    </article>
  );
}

export default BudgetCard;
