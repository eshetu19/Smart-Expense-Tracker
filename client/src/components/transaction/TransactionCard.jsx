
import {
  ArrowDownLeft,
  ArrowUpRight,
  MoreHorizontal,
  Pencil,
  Eye,
  Trash2,
} from "lucide-react";

import Badge from "../common/Badge";
import Button from "../common/Button";
import Dropdown from "../common/Dropdown";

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

const getTransactionAccount = (transaction) => {
  return transaction.transactionType === "INCOME"
    ? transaction.toAccount
    : transaction.fromAccount;
};

const getAccountName = (account) => {
  if (!account) return "Account";

  if (typeof account === "string") {
    return "Account";
  }

  return account.name || "Account";
};

const getCategoryName = (category) => {
  if (!category) return "Uncategorized";

  if (typeof category === "string") {
    return category;
  }

  return category.name || "Uncategorized";
};

const formatCurrency = (amountCents, currency, locale) => {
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
};

const formatDate = (date, locale) => {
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
};

function TransactionCard({
  transaction,
  locale = "en-US",
  onView,
  onEdit,
  onDelete,
}) {
  const isIncome = transaction.transactionType === "INCOME";

  const status = statusConfig[transaction.status] || {
    label: "Unknown",
    variant: "neutral",
  };

  const account = getTransactionAccount(transaction);

  const currency =
    account && typeof account === "object"
      ? account.currency
      : transaction.currency;

  const amount = formatCurrency(
    transaction.amountCents,
    currency,
    locale
  );

  const actions = [];

  if (onEdit) {
    actions.push({
      id: "edit",
      label: "Edit transaction",
      icon: <Pencil size={16} />,
      onClick: () => onEdit(transaction),
    });
  }

  if (onDelete) {
    actions.push({
      id: "delete",
      label: "Delete transaction",
      icon: <Trash2 size={16} />,
      variant: "danger",
      onClick: () => onDelete(transaction),
    });
  }

  return (
    <article className="rounded-lg border border-border-default bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-medium text-text-primary">
            {transaction.title || "Untitled transaction"}
          </h3>

          <p className="mt-1 truncate text-xs text-text-secondary">
            {getCategoryName(transaction.category)}
            {" · "}
            {getAccountName(account)}
          </p>
        </div>

        {actions.length > 0 && (
          <Dropdown
            trigger={<MoreHorizontal size={18} />}
            triggerLabel={`Actions for ${transaction.title || "transaction"}`}
            triggerClassName="h-9 w-9 shrink-0 border-transparent px-0"
            items={actions}
            align="right"
          />
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 text-xs font-medium ${
              isIncome ? "text-income" : "text-expense"
            }`}
          >
            {isIncome ? (
              <ArrowDownLeft size={14} aria-hidden="true" />
            ) : (
              <ArrowUpRight size={14} aria-hidden="true" />
            )}

            {isIncome ? "Income" : "Expense"}
          </span>

          <Badge variant={status.variant}>
            {status.label}
          </Badge>
        </div>

        <span
          className={`shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums ${
            isIncome ? "text-income" : "text-expense"
          }`}
        >
          {isIncome ? "+" : "−"}
          {amount}
        </span>
      </div>

      <div className="mt-3 flex flex-col gap-3 border-t border-border-subtle pt-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-text-tertiary">
          {formatDate(transaction.transactionDate, locale)}
        </p>

        {onView && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="w-full sm:w-auto"
            onClick={() => onView(transaction)}
          >
            <Eye size={15} aria-hidden="true" />
            View details
          </Button>
        )}
      </div>
    </article>
  );
}

export default TransactionCard;
