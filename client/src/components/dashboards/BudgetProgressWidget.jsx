
import { AlertTriangle, CheckCircle2, TrendingUp } from "lucide-react";
import Card from "../common/Card";
import Badge from "../common/Badge";
import Button from "../common/Button";
import EmptyState from "../common/EmptyState";
import Loader from "../common/Loader";

function formatCurrency(amountCents, currency, locale) {
  if (
    !Number.isSafeInteger(amountCents) ||
    amountCents < 0 ||
    !currency
  ) {
    return "—";
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amountCents / 100);
  } catch {
    return "—";
  }
}

function getBudgetHealth(percentage) {
  if (percentage >= 100) {
    return {
      label: "Over budget",
      variant: "danger",
      barClass: "bg-expense",
      textClass: "text-expense",
      Icon: AlertTriangle,
    };
  }

  if (percentage >= 80) {
    return {
      label: "Near limit",
      variant: "warning",
      barClass: "bg-warning",
      textClass: "text-warning",
      Icon: AlertTriangle,
    };
  }

  return {
    label: "On track",
    variant: "success",
    barClass: "bg-income",
    textClass: "text-income",
    Icon: CheckCircle2,
  };
}

function BudgetProgressItem({ budget, locale }) {
  const spentIsValid =
    Number.isSafeInteger(budget.spentCents) &&
    budget.spentCents >= 0;

  const limitIsValid =
    Number.isSafeInteger(budget.limitCents) &&
    budget.limitCents > 0;

  const currency =
    budget.currency || budget.account?.currency;

  const hasValidAmounts = spentIsValid && limitIsValid;

  const percentage = hasValidAmounts
    ? (budget.spentCents / budget.limitCents) * 100
    : null;

  const progressValue =
    percentage === null
      ? 0
      : Math.min(percentage, 100);

  const health =
    percentage === null
      ? null
      : getBudgetHealth(percentage);

  const remainingCents = hasValidAmounts
    ? budget.limitCents - budget.spentCents
    : null;

  const budgetName =
    budget.name ||
    budget.category?.name ||
    (typeof budget.category === "string"
      ? budget.category
      : "Unnamed budget");

  const spentAmount = formatCurrency(
    budget.spentCents,
    currency,
    locale
  );

  const limitAmount = formatCurrency(
    budget.limitCents,
    currency,
    locale
  );

  const remainingAmount =
    remainingCents === null
      ? "—"
      : formatCurrency(
          Math.abs(remainingCents),
          currency,
          locale
        );

  return (
    <div className="border-b border-border-subtle py-5 last:border-0 last:pb-0 first:pt-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-text-primary">
            {budgetName}
          </h3>

          {budget.periodLabel && (
            <p className="mt-1 text-xs text-text-secondary">
              {budget.periodLabel}
            </p>
          )}
        </div>

        {health && (
          <Badge variant={health.variant}>
            {health.label}
          </Badge>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-text-secondary">
            Spent
          </p>

          <p className="mt-1 break-words text-sm font-semibold tabular-nums text-text-primary">
            {spentAmount}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-text-secondary">
            Budget limit
          </p>

          <p className="mt-1 break-words text-sm font-semibold tabular-nums text-text-primary">
            {limitAmount}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div
          className="h-2.5 overflow-hidden rounded-full bg-surface-secondary"
          role="progressbar"
          aria-label={`${budgetName} budget usage`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressValue}
          aria-valuetext={
            percentage === null
              ? "Budget progress unavailable"
              : `${percentage.toFixed(1)}% of budget used`
          }
        >
          <div
            className={`h-full rounded-full transition-[width] duration-300 ${
              health?.barClass || "bg-border-strong"
            }`}
            style={{ width: `${progressValue}%` }}
          />
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`text-xs font-medium tabular-nums ${
              health?.textClass || "text-text-secondary"
            }`}
          >
            {percentage === null
              ? "Progress unavailable"
              : `${percentage.toFixed(1)}% used`}
          </span>

          {remainingCents !== null && (
            <span className="text-xs text-text-secondary">
              {remainingCents >= 0 ? (
                <>
                  {remainingAmount} remaining
                </>
              ) : (
                <>
                  {remainingAmount} over budget
                </>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function BudgetProgressWidget({
  budgets = [],
  loading = false,
  error = null,
  locale = "en-US",
  onViewAll,
  onAddBudget,
  onRetry,
  className = "",
}) {
  const hasBudgets =
    Array.isArray(budgets) && budgets.length > 0;

  return (
    <Card className={className}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp
              size={18}
              className="text-navy-900"
              aria-hidden="true"
            />

            <h2 className="text-base font-semibold text-text-primary">
              Budget Overview
            </h2>
          </div>

          <p className="mt-1 text-xs text-text-secondary">
            Track your spending against your budgets
          </p>
        </div>

        {onViewAll && (
          <Button
            variant="secondary"
            size="sm"
            onClick={onViewAll}
          >
            View all
          </Button>
        )}
      </div>

      <div className="mt-6">
        {loading ? (
          <div
            className="flex min-h-48 items-center justify-center"
            aria-live="polite"
          >
            <Loader
              size="md"
              label="Loading budgets..."
            />
          </div>
        ) : error ? (
          <div
            className="flex min-h-48 flex-col items-center justify-center gap-3 text-center"
            role="alert"
          >
            <p className="text-sm font-medium text-text-primary">
              Unable to load budgets
            </p>

            <p className="max-w-sm text-sm text-text-secondary">
              {typeof error === "string"
                ? error
                : "Something went wrong while retrieving your budgets."}
            </p>

            {onRetry && (
              <Button
                variant="secondary"
                size="sm"
                onClick={onRetry}
              >
                Try again
              </Button>
            )}
          </div>
        ) : !hasBudgets ? (
          <EmptyState
            title="No budgets created"
            description="Create a budget to start tracking your spending and keeping your finances on track."
            action={
              onAddBudget
                ? {
                    label: "Create budget",
                    onClick: onAddBudget,
                  }
                : undefined
            }
            className="min-h-56 border-0 bg-transparent"
          />
        ) : (
          <div>
            {budgets.map((budget) => (
              <BudgetProgressItem
                key={budget.id || budget._id}
                budget={budget}
                locale={locale}
              />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

export default BudgetProgressWidget;
