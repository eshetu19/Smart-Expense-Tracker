
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Pencil,
  Pause,
  Play,
  Trash2,
  Wallet,
} from "lucide-react";

import Badge from "../common/Badge";

const FREQUENCY_LABELS = {
  DAILY: "Daily",
  WEEKLY: "Weekly",
  MONTHLY: "Monthly",
  YEARLY: "Yearly",
};

function formatCurrency(amountCents, currency = "ETB") {
  const amount = Number(amountCents || 0) / 100;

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

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function getName(value, fallback) {
  if (!value) return fallback;
  if (typeof value === "string") return fallback;
  return value.name || fallback;
}

function RecurringCard({
  recurring,
  accountName,
  categoryName,
  currency,
  onEdit,
  onPause,
  onResume,
  onDelete,
}) {
  if (!recurring) return null;

  const isIncome = recurring.transactionType === "INCOME";
  const isActive = recurring.isActive === true;

  const resolvedCurrency =
    currency ||
    recurring.account?.currency ||
    recurring.currency ||
    "ETB";

  const resolvedAccountName =
    accountName ||
    getName(recurring.account, "Account");

  const resolvedCategoryName =
    categoryName ||
    getName(recurring.category, "Uncategorized");

  const amount = formatCurrency(
    recurring.amountCents,
    resolvedCurrency
  );

  const statusVariant = isActive ? "success" : "warning";
  const statusLabel = isActive ? "Active" : "Paused";

  const frequency =
    FREQUENCY_LABELS[recurring.frequency] ||
    recurring.frequency ||
    "Unknown";

  return (
    <article className="flex h-full flex-col rounded-xl border border-border-default bg-surface p-5 transition-colors hover:border-navy-900/20">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${
              isIncome
                ? "bg-income-subtle text-income"
                : "bg-expense-subtle text-expense"
            }`}
          >
            {isIncome ? (
              <ArrowDownLeft size={21} aria-hidden="true" />
            ) : (
              <ArrowUpRight size={21} aria-hidden="true" />
            )}
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-text-primary">
              {recurring.title || "Untitled recurring transaction"}
            </h3>

            <p className="mt-1 truncate text-xs text-text-secondary">
              {resolvedCategoryName}
            </p>
          </div>
        </div>

        <Badge variant={statusVariant}>
          {statusLabel}
        </Badge>
      </div>

      {recurring.description && (
        <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-text-secondary">
          {recurring.description}
        </p>
      )}

      <div className="mt-5">
        <p className="text-xs text-text-secondary">
          Recurring amount
        </p>

        <p
          className={`mt-1 break-words text-2xl font-semibold tabular-nums ${
            isIncome ? "text-income" : "text-expense"
          }`}
        >
          {amount}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 rounded-lg bg-surface-secondary p-3 sm:grid-cols-2">
        <div className="flex min-w-0 items-start gap-2">
          <Clock3
            size={16}
            className="mt-0.5 shrink-0 text-text-secondary"
            aria-hidden="true"
          />

          <div className="min-w-0">
            <p className="text-xs text-text-secondary">
              Frequency
            </p>
            <p className="mt-1 truncate text-sm font-medium text-text-primary">
              {frequency}
            </p>
          </div>
        </div>

        <div className="flex min-w-0 items-start gap-2">
          <Wallet
            size={16}
            className="mt-0.5 shrink-0 text-text-secondary"
            aria-hidden="true"
          />

          <div className="min-w-0">
            <p className="text-xs text-text-secondary">
              Account
            </p>
            <p className="mt-1 truncate text-sm font-medium text-text-primary">
              {resolvedAccountName}
            </p>
          </div>
        </div>

        <div className="flex min-w-0 items-start gap-2">
          <CalendarDays
            size={16}
            className="mt-0.5 shrink-0 text-text-secondary"
            aria-hidden="true"
          />

          <div className="min-w-0">
            <p className="text-xs text-text-secondary">
              Next execution
            </p>
            <p className="mt-1 text-sm font-medium text-text-primary">
              {formatDate(recurring.nextExecutionDate)}
            </p>
          </div>
        </div>

        <div className="flex min-w-0 items-start gap-2">
          <CalendarDays
            size={16}
            className="mt-0.5 shrink-0 text-text-secondary"
            aria-hidden="true"
          />

          <div className="min-w-0">
            <p className="text-xs text-text-secondary">
              Last execution
            </p>
            <p className="mt-1 text-sm font-medium text-text-primary">
              {formatDate(recurring.lastExecutionDate)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-text-secondary">
          Starts {formatDate(recurring.startDate)}
        </p>

        <p className="text-xs text-text-secondary">
          {recurring.endDate
            ? `Ends ${formatDate(recurring.endDate)}`
            : "No end date"}
        </p>
      </div>

      <div className="mt-auto flex items-center justify-end gap-2 border-t border-border-default pt-4">
        <button
          type="button"
          onClick={() => onEdit?.(recurring)}
          aria-label={`Edit ${recurring.title || "recurring transaction"}`}
          title="Edit recurring transaction"
          className="rounded-lg p-2 text-text-secondary transition hover:bg-surface-secondary hover:text-text-primary"
        >
          <Pencil size={17} />
        </button>

        {isActive ? (
          <button
            type="button"
            onClick={() => onPause?.(recurring)}
            aria-label={`Pause ${recurring.title || "recurring transaction"}`}
            title="Pause recurring transaction"
            className="rounded-lg p-2 text-text-secondary transition hover:bg-surface-secondary hover:text-text-primary"
          >
            <Pause size={17} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onResume?.(recurring)}
            aria-label={`Resume ${recurring.title || "recurring transaction"}`}
            title="Resume recurring transaction"
            className="rounded-lg p-2 text-income-text transition hover:bg-income-subtle"
          >
            <Play size={17} />
          </button>
        )}

        <button
          type="button"
          onClick={() => onDelete?.(recurring)}
          aria-label={`Delete ${recurring.title || "recurring transaction"}`}
          title="Delete recurring transaction"
          className="rounded-lg p-2 text-expense-text transition hover:bg-expense-subtle"
        >
          <Trash2 size={17} />
        </button>
      </div>
    </article>
  );
}

export default RecurringCard;
