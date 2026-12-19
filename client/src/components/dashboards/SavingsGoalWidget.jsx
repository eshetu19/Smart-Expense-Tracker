
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Target,
  Trophy,
} from "lucide-react";
import Card from "../common/Card";
import Badge from "../common/Badge";
import Button from "../common/Button";
import EmptyState from "../common/EmptyState";
import Loader from "../common/Loader";

const formatCurrency = (amountCents, currency, locale) => {
  if (!Number.isSafeInteger(amountCents) || amountCents < 0 || !currency) {
    return null;
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amountCents / 100);
  } catch {
    return null;
  }
};

const formatPercentage = (value, locale) => {
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 1,
  }).format(value);
};

const parseCalendarDate = (value) => {
  if (typeof value !== "string") {
    return null;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
};

const formatTargetDate = (value, locale) => {
  const date = parseCalendarDate(value);

  if (!date) {
    return null;
  }

  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
};

const isTargetDatePassed = (value) => {
  const targetDate = parseCalendarDate(value);

  if (!targetDate) {
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return targetDate < today;
};

function GoalProgress({ percentage, completed }) {
  const progressWidth = Math.min(percentage, 100);

  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-surface-secondary"
      role="progressbar"
      aria-label="Savings goal progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.min(Math.round(percentage), 100)}
      aria-valuetext={`${formatPercentage(percentage, "en-US")}% complete`}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ${
          completed ? "bg-income" : "bg-navy-900"
        }`}
        style={{ width: `${progressWidth}%` }}
      />
    </div>
  );
}

function SavingsGoalCard({ goal, locale }) {
  const savedIsValid =
    Number.isSafeInteger(goal.savedCents) && goal.savedCents >= 0;

  const targetIsValid =
    Number.isSafeInteger(goal.targetCents) && goal.targetCents > 0;

  const hasValidAmounts = savedIsValid && targetIsValid;

  const percentage = hasValidAmounts
    ? (goal.savedCents / goal.targetCents) * 100
    : 0;

  const completed = hasValidAmounts && goal.savedCents >= goal.targetCents;

  const remainingCents = hasValidAmounts
    ? Math.max(goal.targetCents - goal.savedCents, 0)
    : 0;

  const savedAmount = formatCurrency(
    goal.savedCents,
    goal.currency,
    locale
  );

  const targetAmount = formatCurrency(
    goal.targetCents,
    goal.currency,
    locale
  );

  const remainingAmount = formatCurrency(
    remainingCents,
    goal.currency,
    locale
  );

  const formattedTargetDate = formatTargetDate(goal.targetDate, locale);

  const targetDatePassed =
    !completed && isTargetDatePassed(goal.targetDate);

  const hasValidCurrency = Boolean(
    savedAmount && targetAmount && remainingAmount
  );

  return (
    <div className="rounded-xl border border-border-default bg-surface p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-income-subtle text-income">
            <Target size={20} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-text-primary">
              {goal.name || "Untitled goal"}
            </h3>

            <div className="mt-1 flex items-center gap-1.5 text-xs text-text-secondary">
              <CalendarDays size={13} />
              <span>
                {formattedTargetDate
                  ? `Target date: ${formattedTargetDate}`
                  : "Target date not available"}
              </span>
            </div>
          </div>
        </div>

        {completed ? (
          <Badge variant="success">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 size={12} />
              Completed
            </span>
          </Badge>
        ) : targetDatePassed ? (
          <Badge variant="warning">Overdue</Badge>
        ) : (
          <Badge variant="neutral">In progress</Badge>
        )}
      </div>

      <div className="mt-5">
        {hasValidAmounts && hasValidCurrency ? (
          <>
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xs text-text-secondary">Saved so far</p>
                <p className="mt-1 text-xl font-semibold tabular-nums text-text-primary">
                  {savedAmount}
                </p>
              </div>

              <p className="text-sm font-semibold tabular-nums text-text-secondary">
                {formatPercentage(percentage, locale)}%
              </p>
            </div>

            <div className="mt-3">
              <GoalProgress
                percentage={percentage}
                completed={completed}
              />
            </div>

            <div className="mt-4 flex flex-wrap justify-between gap-3 text-xs">
              <div>
                <p className="text-text-secondary">Target amount</p>
                <p className="mt-1 font-medium tabular-nums text-text-primary">
                  {targetAmount}
                </p>
              </div>

              <div className="text-right">
                <p className="text-text-secondary">
                  {completed ? "Amount remaining" : "Still needed"}
                </p>
                <p className="mt-1 font-medium tabular-nums text-text-primary">
                  {remainingAmount}
                </p>
              </div>
            </div>

            {completed && (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-income-subtle px-3 py-2 text-xs font-medium text-income-dark">
                <Trophy size={15} />
                You've reached your savings target.
              </div>
            )}

            {targetDatePassed && (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-warning-subtle px-3 py-2 text-xs font-medium text-warning">
                <AlertTriangle size={15} />
                The target date has passed.
              </div>
            )}
          </>
        ) : (
          <div className="rounded-lg bg-warning-subtle p-3 text-sm text-warning">
            This goal has invalid or incomplete financial data. Check its
            saved amount, target amount, and currency.
          </div>
        )}
      </div>
    </div>
  );
}

function SavingsGoalWidget({
  goals = [],
  loading = false,
  error = null,
  locale = "en-US",
  onViewAll,
  onAddGoal,
  onRetry,
  className = "",
}) {
  const hasGoals = Array.isArray(goals) && goals.length > 0;

  return (
    <Card className={className}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            Savings Goals
          </h2>
          <p className="mt-1 text-xs text-text-secondary">
            Track your progress toward financial goals.
          </p>
        </div>

        {typeof onViewAll === "function" && (
          <Button variant="secondary" size="sm" onClick={onViewAll}>
            View all
          </Button>
        )}
      </div>

      <div className="mt-5">
        {loading ? (
          <div className="flex min-h-40 items-center justify-center">
            <Loader size="md" label="Loading savings goals..." />
          </div>
        ) : error ? (
          <div className="rounded-lg border border-border-default p-5 text-center">
            <p className="text-sm font-medium text-text-primary">
              Unable to load savings goals
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              {typeof error === "string"
                ? error
                : "Something went wrong while loading your goals."}
            </p>

            {typeof onRetry === "function" && (
              <div className="mt-4">
                <Button variant="secondary" size="sm" onClick={onRetry}>
                  Try again
                </Button>
              </div>
            )}
          </div>
        ) : !hasGoals ? (
          <EmptyState
            title="No savings goals yet"
            description="Create a savings goal and start tracking your progress."
            action={
              typeof onAddGoal === "function"
                ? {
                    label: "Create savings goal",
                    onClick: onAddGoal,
                  }
                : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {goals.map((goal, index) => (
              <SavingsGoalCard
                key={goal.id ?? `${goal.name ?? "goal"}-${index}`}
                goal={goal}
                locale={locale}
              />
            ))}
          </div>
        )}

        {!loading && !error && hasGoals && typeof onAddGoal === "function" && (
          <div className="mt-4 border-t border-border-subtle pt-4">
            <Button
              variant="secondary"
              size="sm"
              onClick={onAddGoal}
              block
            >
              Add savings goal
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

export default SavingsGoalWidget;
