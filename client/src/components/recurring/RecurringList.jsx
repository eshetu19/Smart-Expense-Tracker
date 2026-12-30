
import { Repeat } from "lucide-react";

import RecurringCard from "./RecurringCard";
import EmptyState from "../common/EmptyState";

function getRelatedId(value) {
  if (value && typeof value === "object") {
    return value._id || value.id || "";
  }

  return value || "";
}

function RecurringList({
  items = [],
  accounts = [],
  categories = [],
  loading = false,
  error = "",
  onRetry,
  onEdit,
  onPause,
  onResume,
  onDelete,
}) {
  function getAccount(item) {
    const accountId = getRelatedId(item.account);

    return (
      (item.account && typeof item.account === "object"
        ? item.account
        : null) ||
      accounts.find(
        (account) => (account._id || account.id) === accountId
      ) ||
      null
    );
  }

  function getCategory(item) {
    const categoryId = getRelatedId(item.category);

    return (
      (item.category && typeof item.category === "object"
        ? item.category
        : null) ||
      categories.find(
        (category) => (category._id || category.id) === categoryId
      ) ||
      null
    );
  }

  if (loading) {
    return (
      <div
        className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
        aria-label="Loading recurring transactions"
      >
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-xl border border-border-default bg-surface p-5"
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-surface-secondary" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-2/3 rounded bg-surface-secondary" />
                <div className="h-3 w-1/3 rounded bg-surface-secondary" />
              </div>
            </div>

            <div className="mb-5 h-7 w-1/2 rounded bg-surface-secondary" />

            <div className="mb-3 h-4 w-full rounded bg-surface-secondary" />
            <div className="mb-3 h-4 w-4/5 rounded bg-surface-secondary" />
            <div className="h-4 w-3/5 rounded bg-surface-secondary" />

            <div className="mt-6 h-9 w-full rounded-lg bg-surface-secondary" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-expense/20 bg-expense/5 px-6 py-10 text-center"
      >
        <h3 className="text-base font-semibold text-text-primary">
          Unable to load recurring transactions
        </h3>

        <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
          {error}
        </p>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 text-sm font-semibold text-primary hover:underline"
          >
            Try again
          </button>
        )}
      </div>
    );
  }

  if (!items.length) {
    return (
      <EmptyState
        icon={Repeat}
        title="No recurring transactions yet"
        description="Set up recurring income or expenses to keep track of regular financial activity."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => {
        const recurring = item.recurring || item;
        const recurringId = recurring._id || recurring.id;
        const account = getAccount(recurring);
        const category = getCategory(recurring);

        return (
          <RecurringCard
            key={recurringId}
            recurring={recurring}
            accountName={account?.name || "Unknown account"}
            categoryName={category?.name || "Uncategorized"}
            currency={account?.currency || "ETB"}
            onEdit={onEdit}
            onPause={onPause}
            onResume={onResume}
            onDelete={onDelete}
          />
        );
      })}
    </div>
  );
}

export default RecurringList;
