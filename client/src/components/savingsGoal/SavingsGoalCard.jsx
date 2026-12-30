
import {
  CalendarDays,
  CheckCircle2,
  CirclePause,
  CirclePlay,
  Pencil,
  Target,
  Trash2,
  Wallet,
  XCircle,
} from "lucide-react";

import Badge from "../common/Badge";

function formatCurrency(cents, currency = "ETB") {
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

function formatDate(value) {
  if (!value) return "No target date";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "No target date";

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

const STATUS_VARIANTS = {
  ACTIVE: "success",
  COMPLETED: "success",
  PAUSED: "warning",
  CANCELLED: "danger",
};

const STATUS_LABELS = {
  ACTIVE: "Active",
  COMPLETED: "Completed",
  PAUSED: "Paused",
  CANCELLED: "Cancelled",
};

function SavingsGoalCard({
  item,
  accountName,
  onEdit,
  onChangeStatus,
  onDelete,
}) {
  if (!item?.goal) return null;

  const { goal } = item;

  const status = goal.status || "ACTIVE";
  const currency = goal.account?.currency || "ETB";

  const targetCents = Number(goal.targetAmountCents || 0);
  const savedCents = Number(item.savedCents || 0);
  const remainingCents = Math.max(
    0,
    Number(item.remainingCents ?? targetCents - savedCents)
  );

  const percentage = Math.min(
    100,
    Math.max(0, Number(item.percent || 0))
  );

  const isEditable = !["COMPLETED", "CANCELLED"].includes(status);
  const isActive = status === "ACTIVE";
  const isPaused = status === "PAUSED";

  const progressColor =
    status === "COMPLETED"
      ? "bg-income"
      : "bg-navy-900";

  const priorityVariant =
    goal.priority === "HIGH"
      ? "danger"
      : goal.priority === "LOW"
        ? "neutral"
        : "warning";

  return (
    <article className="flex h-full flex-col rounded-xl border border-border-default bg-surface p-5 transition-colors hover:border-navy-900/20">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-navy-900">
            <Target size={21} aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-text-primary">
              {goal.name}
            </h3>

            <p className="mt-1 flex items-center gap-1.5 text-xs text-text-secondary">
              <Wallet size={13} aria-hidden="true" />
              <span className="truncate">
                {accountName || goal.account?.name || "Savings account"}
              </span>
            </p>
          </div>
        </div>

        <Badge variant={STATUS_VARIANTS[status] || "neutral"}>
          {STATUS_LABELS[status] || status}
        </Badge>
      </div>

      {goal.description && (
        <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-text-secondary">
          {goal.description}
        </p>
      )}

      <div className="mt-5 space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs text-text-secondary">
              Saved so far
            </p>

            <p className="mt-1 break-words text-xl font-semibold text-text-primary tabular-nums">
              {formatCurrency(savedCents, currency)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-text-secondary">
              Target amount
            </p>

            <p className="mt-1 break-words text-sm font-semibold text-text-primary tabular-nums">
              {formatCurrency(targetCents, currency)}
            </p>
          </div>
        </div>

        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-surface-secondary"
          role="progressbar"
          aria-label={`${goal.name} savings progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentage}
          aria-valuetext={`${percentage}% completed`}
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${progressColor}`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-text-secondary">
            {formatCurrency(remainingCents, currency)} remaining
          </p>

          <p className="text-xs font-semibold text-navy-900 tabular-nums">
            {percentage}% completed
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-default pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={priorityVariant}>
            {goal.priority || "MEDIUM"} priority
          </Badge>

          <span className="flex items-center gap-1 text-xs text-text-secondary">
            <CalendarDays size={13} aria-hidden="true" />
            {formatDate(goal.targetDate)}
          </span>
        </div>

        {status === "COMPLETED" && (
          <CheckCircle2
            size={19}
            className="text-income"
            aria-label="Goal completed"
          />
        )}
      </div>

      <div className="mt-auto flex items-center justify-end gap-2 border-t border-border-default pt-4">
        {isEditable && (
          <button
            type="button"
            onClick={() => onEdit?.(item)}
            aria-label={`Edit ${goal.name}`}
            title="Edit goal"
            className="rounded-lg p-2 text-text-secondary transition hover:bg-surface-secondary hover:text-text-primary"
          >
            <Pencil size={17} />
          </button>
        )}

        {isActive && (
          <>
            <button
              type="button"
              onClick={() => onChangeStatus?.(item, "PAUSED")}
              aria-label={`Pause ${goal.name}`}
              title="Pause goal"
              className="rounded-lg p-2 text-text-secondary transition hover:bg-surface-secondary hover:text-text-primary"
            >
              <CirclePause size={17} />
            </button>

            <button
              type="button"
              onClick={() => onChangeStatus?.(item, "CANCELLED")}
              aria-label={`Cancel ${goal.name}`}
              title="Cancel goal"
              className="rounded-lg p-2 text-expense-text transition hover:bg-expense-subtle"
            >
              <XCircle size={17} />
            </button>
          </>
        )}

        {isPaused && (
          <>
            <button
              type="button"
              onClick={() => onChangeStatus?.(item, "ACTIVE")}
              aria-label={`Resume ${goal.name}`}
              title="Resume goal"
              className="rounded-lg p-2 text-income-text transition hover:bg-income-subtle"
            >
              <CirclePlay size={17} />
            </button>

            <button
              type="button"
              onClick={() => onChangeStatus?.(item, "CANCELLED")}
              aria-label={`Cancel ${goal.name}`}
              title="Cancel goal"
              className="rounded-lg p-2 text-expense-text transition hover:bg-expense-subtle"
            >
              <XCircle size={17} />
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => onDelete?.(item)}
          aria-label={`Delete ${goal.name}`}
          title="Delete goal"
          className="rounded-lg p-2 text-expense-text transition hover:bg-expense-subtle"
        >
          <Trash2 size={17} />
        </button>
      </div>
    </article>
  );
}

export default SavingsGoalCard;
