
import { AlertCircle, Target } from "lucide-react";

import SavingsGoalCard from "./SavingsGoalCard";

function SavingsGoalList({
  items = [],
  accounts = [],
  loading = false,
  error = "",
  onEdit,
  onChangeStatus,
  onDelete,
}) {
  function getAccountName(goal) {
    const account = goal?.account;

    if (account && typeof account === "object") {
      return account.name || "Unknown account";
    }

    const accountId = account?._id || account?.id || account;

    const matchingAccount = accounts.find(
      (item) => (item._id || item.id) === accountId
    );

    return matchingAccount?.name || "Unknown account";
  }

  if (loading) {
    return (
      <div
        className="grid grid-cols-1 gap-5 lg:grid-cols-2"
        aria-label="Loading savings goals"
      >
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-xl border border-border-default bg-surface p-5"
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-surface-secondary" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/2 rounded bg-surface-secondary" />
                <div className="h-3 w-1/3 rounded bg-surface-secondary" />
              </div>
            </div>

            <div className="mb-4 h-3 w-full rounded bg-surface-secondary" />
            <div className="h-2 w-full rounded bg-surface-secondary" />

            <div className="mt-5 flex justify-between">
              <div className="h-4 w-1/4 rounded bg-surface-secondary" />
              <div className="h-4 w-1/4 rounded bg-surface-secondary" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center rounded-xl border border-expense/20 bg-expense/5 px-6 py-10 text-center"
      >
        <AlertCircle
          size={32}
          className="mb-3 text-expense-text"
          aria-hidden="true"
        />

        <h3 className="text-base font-semibold text-text-primary">
          Unable to load savings goals
        </h3>

        <p className="mt-2 max-w-md text-sm text-text-secondary">
          {error}
        </p>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-border-default bg-surface px-6 py-12 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-surface-secondary text-text-secondary">
          <Target size={26} aria-hidden="true" />
        </div>

        <h3 className="text-base font-semibold text-text-primary">
          No savings goals yet
        </h3>

        <p className="mt-2 max-w-sm text-sm leading-6 text-text-secondary">
          Create your first savings goal to start tracking your progress
          toward something important.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {items.map((item) => {
        const goal = item.goal || item;

        return (
          <SavingsGoalCard
            key={goal._id}
            item={item}
            accountName={getAccountName(goal)}
            onEdit={onEdit}
            onChangeStatus={onChangeStatus}
            onDelete={onDelete}
          />
        );
      })}
    </div>
  );
}

export default SavingsGoalList;
