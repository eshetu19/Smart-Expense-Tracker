
import {
  ArrowDownLeft,
  ArrowUpRight,
  MoreHorizontal,
  Pencil,
  Eye,
  Trash2,
  RefreshCw,
} from "lucide-react";
import Card from "../common/Card";
import Badge from "../common/Badge";
import Button from "../common/Button";
import Dropdown from "../common/Dropdown";
import EmptyState from "../common/EmptyState";
import Loader from "../common/Loader";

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

function getTransactionActions(transaction, handlers) {
  const actions = [];

  if (handlers.onView) {
    actions.push({
      id: "view",
      label: "View details",
      icon: <Eye size={16} />,
      onClick: () => handlers.onView(transaction),
    });
  }

  if (handlers.onEdit) {
    actions.push({
      id: "edit",
      label: "Edit transaction",
      icon: <Pencil size={16} />,
      onClick: () => handlers.onEdit(transaction),
    });
  }

  if (handlers.onDelete) {
    actions.push({
      id: "delete",
      label: "Delete transaction",
      icon: <Trash2 size={16} />,
      variant: "danger",
      onClick: () => handlers.onDelete(transaction),
    });
  }

  return actions;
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

function TransactionAmount({ transaction, locale }) {
  const isIncome = transaction.type === "INCOME";
  const currency =
    transaction.currency || transaction.account?.currency;

  const amount = formatCurrency(
    transaction.amountCents,
    currency,
    locale
  );

  return (
    <span
      className={`whitespace-nowrap text-sm font-semibold tabular-nums ${
        isIncome ? "text-income" : "text-text-primary"
      }`}
    >
      {isIncome ? "+" : "−"}
      {amount}
    </span>
  );
}

function TransactionStatus({ status }) {
  const config = statusConfig[status];

  if (!config) {
    return <Badge variant="neutral">Unknown</Badge>;
  }

  return <Badge variant={config.variant}>{config.label}</Badge>;
}

function TransactionActions({
  transaction,
  handlers,
}) {
  const items = getTransactionActions(transaction, handlers);

  if (!items.length) return null;

  return (
    <Dropdown
      trigger={<MoreHorizontal size={18} />}
      triggerLabel={`Actions for ${transaction.title || "transaction"}`}
      triggerClassName="h-9 w-9 border-transparent px-0"
      items={items}
      align="right"
    />
  );
}

function TransactionRow({
  transaction,
  locale,
  handlers,
}) {
  const category =
    typeof transaction.category === "string"
      ? transaction.category
      : transaction.category?.name || "Uncategorized";

  return (
    <tr className="border-b border-border-subtle last:border-0 hover:bg-canvas/70">
      <td className="px-5 py-4">
        <div className="font-medium text-text-primary">
          {transaction.title || "Untitled transaction"}
        </div>
        <div className="mt-1 text-xs text-text-secondary">
          {category}
        </div>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-sm text-text-secondary">
        {formatDate(transaction.transactionDate, locale)}
      </td>

      <td className="px-5 py-4">
        <TransactionType type={transaction.type} />
      </td>

      <td className="px-5 py-4">
        <TransactionStatus status={transaction.status} />
      </td>

      <td className="px-5 py-4 text-right">
        <TransactionAmount
          transaction={transaction}
          locale={locale}
        />
      </td>

      <td className="px-5 py-4 text-right">
        <TransactionActions
          transaction={transaction}
          handlers={handlers}
        />
      </td>
    </tr>
  );
}

function TransactionMobileCard({
  transaction,
  locale,
  handlers,
}) {
  const category =
    typeof transaction.category === "string"
      ? transaction.category
      : transaction.category?.name || "Uncategorized";

  return (
    <article className="border-b border-border-subtle p-4 last:border-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-medium text-text-primary">
            {transaction.title || "Untitled transaction"}
          </h3>

          <p className="mt-1 text-xs text-text-secondary">
            {category}
          </p>
        </div>

        <TransactionActions
          transaction={transaction}
          handlers={handlers}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <TransactionType type={transaction.type} />
          <TransactionStatus status={transaction.status} />
        </div>

        <TransactionAmount
          transaction={transaction}
          locale={locale}
        />
      </div>

      <p className="mt-2 text-xs text-text-tertiary">
        {formatDate(transaction.transactionDate, locale)}
      </p>
    </article>
  );
}

function RecentTransactions({
  transactions = [],
  loading = false,
  error = null,
  locale = "en-US",
  onView,
  onEdit,
  onDelete,
  onViewAll,
  onAddTransaction,
  onRetry,
  className = "",
}) {
  const handlers = {
    onView,
    onEdit,
    onDelete,
  };

  const hasTransactions =
    Array.isArray(transactions) && transactions.length > 0;

  return (
    <Card className={className}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            Recent Transactions
          </h2>

          <p className="mt-1 text-xs text-text-secondary">
            Your latest financial activity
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

      <div className="mt-5">
        {loading ? (
          <div
            className="flex min-h-48 items-center justify-center"
            aria-live="polite"
          >
            <Loader size="md" label="Loading transactions..." />
          </div>
        ) : error ? (
          <div
            className="flex min-h-48 flex-col items-center justify-center gap-3 text-center"
            role="alert"
          >
            <p className="text-sm font-medium text-text-primary">
              Unable to load transactions
            </p>

            <p className="max-w-sm text-sm text-text-secondary">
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
                <RefreshCw size={15} />
                Try again
              </Button>
            )}
          </div>
        ) : !hasTransactions ? (
          <EmptyState
            title="No transactions yet"
            description="Your recent income and expenses will appear here when you start recording transactions."
            action={
              onAddTransaction
                ? {
                    label: "Add transaction",
                    onClick: onAddTransaction,
                  }
                : undefined
            }
            className="min-h-56 border-0 bg-transparent"
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[700px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border-default text-xs font-medium text-text-secondary">
                    <th scope="col" className="px-5 py-3">
                      Transaction
                    </th>

                    <th scope="col" className="px-5 py-3">
                      Date
                    </th>

                    <th scope="col" className="px-5 py-3">
                      Type
                    </th>

                    <th scope="col" className="px-5 py-3">
                      Status
                    </th>

                    <th scope="col" className="px-5 py-3 text-right">
                      Amount
                    </th>

                    <th scope="col" className="px-5 py-3 text-right">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((transaction) => (
                    <TransactionRow
                      key={transaction.id || transaction._id}
                      transaction={transaction}
                      locale={locale}
                      handlers={handlers}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden">
              {transactions.map((transaction) => (
                <TransactionMobileCard
                  key={transaction.id || transaction._id}
                  transaction={transaction}
                  locale={locale}
                  handlers={handlers}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </Card>
  );
}

export default RecentTransactions;
