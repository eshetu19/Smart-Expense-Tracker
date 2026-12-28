
import { Wallet } from "lucide-react";
import BudgetCard from "./BudgetCard";
import EmptyState from "../common/EmptyState";

function BudgetList({
  budgets = [],
  progressByBudget = {},
  categoryById = {},
  loading = false,
  error = "",
  onRetry,
  onEdit,
  onDeactivate,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-xl border border-border bg-surface p-5"
          >
            <div className="mb-5 h-5 w-2/5 rounded bg-surface-secondary" />
            <div className="mb-6 h-4 w-1/3 rounded bg-surface-secondary" />
            <div className="mb-3 h-4 w-full rounded bg-surface-secondary" />
            <div className="mb-5 h-2.5 w-full rounded-full bg-surface-secondary" />
            <div className="h-4 w-1/2 rounded bg-surface-secondary" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 text-center">
        <p className="text-sm text-expense-text">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 text-sm font-semibold text-primary hover:underline"
          >
            Try again
          </button>
        )}
      </div>
    );
  }

  if (budgets.length === 0) {
    return (
      <EmptyState
        icon={Wallet}
        title="No budgets yet"
        description="Create a budget to set spending limits and monitor your expenses."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {budgets.map((budget) => {
        const budgetId = budget._id || budget.id;
        const categoryId =
          typeof budget.category === "object"
            ? budget.category?._id || budget.category?.id
            : budget.category;

        return (
          <BudgetCard
            key={budgetId}
            budget={budget}
            progress={progressByBudget[budgetId]}
            categoryName={categoryById[categoryId]}
            onEdit={onEdit}
            onDeactivate={onDeactivate}
            onDelete={onDelete}
          />
        );
      })}
    </div>
  );
}

export default BudgetList;
