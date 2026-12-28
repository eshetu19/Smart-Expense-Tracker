
import {
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";

import Badge from "../common/Badge";
import Button from "../common/Button";
import Card from "../common/Card";
import EmptyState from "../common/EmptyState";
import Loader from "../common/Loader";
import Pagination from "../common/Pagination";
import TransactionCard from "./TransactionCard";

const statusConfig = {
  PENDING: {
    label: "Pending",
    variant: "warning",
  },
  COMPLETED: {
    label: "Completed",
    variant: "success",
  },
  FAILED: {
    label: "Failed",
    variant: "danger",
  },
  CANCELLED: {
    label: "Cancelled",
    variant: "neutral",
  },
};

function formatCurrency(amountCents, currency, locale) {
  if (!Number.isSafeInteger(amountCents) || !currency) {
    return "—";
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.abs(amountCents) / 100);
  } catch {
    return "—";
  }
}

function formatDate(date, locale) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(parsedDate);
}

function getCategoryName(category) {
  if (!category) return "Uncategorized";

  if (typeof category === "string") {
    return category;
  }

  return category.name || "Uncategorized";
}

function getTransactionAccount(transaction) {
  return transaction.transactionType === "INCOME"
    ? transaction.toAccount
    : transaction.fromAccount;
}

function getAccountName(account) {
  if (!account) return "—";

  if (typeof account === "string") {
    return "—";
  }

  return account.name || "—";
}

function getTransactionCurrency(transaction) {
  const account = getTransactionAccount(transaction);

  if (account && typeof account === "object") {
    return account.currency || transaction.currency;
  }

  return transaction.currency;
}

function TransactionType({ type }) {
  const isIncome = type === "INCOME";

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
        isIncome ? "text-income" : "text-expense"
      }`}
    >
      {isIncome ? (
        <ArrowDownLeft size={15} aria-hidden="true" />
      ) : (
        <ArrowUpRight size={15} aria-hidden="true" />
      )}

      {isIncome ? "Income" : "Expense"}
    </span>
  );
}

function TransactionStatus({ status }) {
  const config = statusConfig[status];

  if (!config) {
    return <Badge variant="neutral">Unknown</Badge>;
  }

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  );
}

function TransactionRow({
  transaction,
  locale,
  onView,
  onEdit,
  onDelete,
}) {
  const isIncome = transaction.transactionType === "INCOME";

  const currency = getTransactionCurrency(transaction);

  const amount = formatCurrency(
    transaction.amountCents,
    currency,
    locale
  );

  const account = getTransactionAccount(transaction);

  return (
    <tr className="border-b border-border-subtle last:border-0 transition-colors hover:bg-canvas/70">
      <td className="px-5 py-4">
        <button
          type="button"
          onClick={() => onView?.(transaction)}
          className="text-left"
          disabled={!onView}
        >
          <span className="block font-medium text-text-primary">
            {transaction.title || "Untitled transaction"}
          </span>

          <span className="mt-1 block text-xs text-text-secondary">
            {getCategoryName(transaction.category)}
          </span>
        </button>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-sm text-text-secondary">
        {formatDate(transaction.transactionDate, locale)}
      </td>

      <td className="px-5 py-4">
        <TransactionType type={transaction.transactionType} />
      </td>

      <td className="px-5 py-4">
        <TransactionStatus status={transaction.status} />
      </td>

      <td className="px-5 py-4 text-sm text-text-secondary">
        {getAccountName(account)}
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-right">
        <span
          className={`text-sm font-semibold tabular-nums ${
            isIncome ? "text-income" : "text-expense"
          }`}
        >
          {isIncome ? "+" : "−"}
          {amount}
        </span>
      </td>

      <td className="px-5 py-4 text-right">
        <div className="inline-flex items-center gap-2">
          {onView && (
            <button
              type="button"
              onClick={() => onView(transaction)}
              className="rounded-default px-2 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-canvas hover:text-text-primary"
            >
              View
            </button>
          )}

          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(transaction)}
              className="rounded-default px-2 py-1.5 text-xs font-medium text-navy-900 transition-colors hover:bg-canvas"
            >
              Edit
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(transaction)}
              className="rounded-default px-2 py-1.5 text-xs font-medium text-expense transition-colors hover:bg-expense-subtle"
            >
              Delete
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

function TransactionList({
  transactions = [],
  pagination,
  loading = false,
  error = null,
  locale = "en-US",
  onPageChange,
  onView,
  onEdit,
  onDelete,
  onAddTransaction,
  onRetry,
}) {
  const hasTransactions =
    Array.isArray(transactions) && transactions.length > 0;

  if (loading && !hasTransactions) {
    return (
      <Card>
        <div
          className="flex min-h-64 items-center justify-center"
          aria-live="polite"
        >
          <Loader
            size="md"
            label="Loading transactions..."
          />
        </div>
      </Card>
    );
  }

  if (error && !hasTransactions) {
    return (
      <Card>
        <div
          className="flex min-h-64 flex-col items-center justify-center gap-3 text-center"
          role="alert"
        >
          <p className="text-sm font-semibold text-text-primary">
            Unable to load transactions
          </p>

          <p className="max-w-md text-sm text-text-secondary">
            {typeof error === "string"
              ? error
              : "Something went wrong while retrieving your transactions."}
          </p>

          {onRetry && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onRetry}
            >
              <RefreshCw size={15} aria-hidden="true" />
              Try again
            </Button>
          )}
        </div>
      </Card>
    );
  }

  if (!hasTransactions) {
    return (
      <EmptyState
        title="No transactions found"
        description="Try changing your filters or add a transaction to get started."
        action={
          onAddTransaction
            ? {
                label: "Add transaction",
                onClick: onAddTransaction,
              }
            : undefined
        }
        secondaryAction={
          onRetry
            ? {
                label: "Refresh",
                variant: "secondary",
                onClick: onRetry,
              }
            : undefined
        }
      />
    );
  }

  const currentPage = pagination?.page || 1;
  const totalPages = pagination?.totalPages || 1;
  const totalItems = pagination?.total ?? transactions.length;
  const pageSize = pagination?.limit || transactions.length;

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-lg border border-expense/30 bg-expense-subtle p-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-expense-text">
            Could not refresh transactions. Showing the previous results.
          </p>

          {onRetry && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onRetry}
            >
              Retry
            </Button>
          )}
        </div>
      )}

      <Card padding="p-0">
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border-default bg-canvas/60 text-xs font-medium text-text-secondary">
                <th scope="col" className="px-5 py-4">
                  Transaction
                </th>

                <th scope="col" className="px-5 py-4">
                  Date
                </th>

                <th scope="col" className="px-5 py-4">
                  Type
                </th>

                <th scope="col" className="px-5 py-4">
                  Status
                </th>

                <th scope="col" className="px-5 py-4">
                  Account
                </th>

                <th scope="col" className="px-5 py-4 text-right">
                  Amount
                </th>

                <th scope="col" className="px-5 py-4 text-right">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((transaction) => (
                <TransactionRow
                  key={transaction._id || transaction.id}
                  transaction={transaction}
                  locale={locale}
                  onView={onView}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-border-subtle md:hidden">
          {transactions.map((transaction) => (
            <TransactionCard
              key={transaction._id || transaction.id}
              transaction={transaction}
              locale={locale}
              onView={onView}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>

        {loading && hasTransactions && (
          <div
            className="border-t border-border-subtle px-4 py-3 text-center text-xs text-text-secondary"
            aria-live="polite"
          >
            Updating transactions...
          </div>
        )}
      </Card>

      {pagination && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={onPageChange}
          showSummary
        />
      )}
    </div>
  );
}

export default TransactionList;
