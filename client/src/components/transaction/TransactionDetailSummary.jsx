
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  Wallet,
} from "lucide-react";

import Card from "../common/Card";
import Badge from "../common/Badge";

const statusConfig = {
  PENDING: { label: "Pending", variant: "warning" },
  COMPLETED: { label: "Completed", variant: "success" },
  FAILED: { label: "Failed", variant: "danger" },
  CANCELLED: { label: "Cancelled", variant: "neutral" },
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
    month: "long",
    day: "numeric",
  }).format(parsedDate);
}

function TransactionDetailSummary({
  transaction,
  locale = "en-US",
}) {
  if (!transaction) return null;

  const isIncome = transaction.transactionType === "INCOME";

  const account = isIncome
    ? transaction.toAccount
    : transaction.fromAccount;

  const currency =
    account && typeof account === "object"
      ? account.currency || transaction.currency
      : transaction.currency;

  const amount = formatCurrency(
    transaction.amountCents,
    currency,
    locale
  );

  const status = statusConfig[transaction.status] || {
    label: "Unknown",
    variant: "neutral",
  };

  const accountName =
    account && typeof account === "object"
      ? account.name
      : "Account";

  return (
    <Card>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                  isIncome ? "text-income" : "text-expense"
                }`}
              >
                {isIncome ? (
                  <ArrowDownLeft size={15} />
                ) : (
                  <ArrowUpRight size={15} />
                )}

                {isIncome ? "Income" : "Expense"}
              </span>

              <Badge variant={status.variant}>
                {status.label}
              </Badge>
            </div>

            <h2 className="mt-3 break-words text-xl font-semibold text-text-primary">
              {transaction.title || "Untitled transaction"}
            </h2>

            <p className="mt-1 text-sm text-text-secondary">
              Transaction overview
            </p>
          </div>

          <div
            className={`text-left sm:text-right ${
              isIncome ? "text-income" : "text-expense"
            }`}
          >
            <p className="text-xs font-medium text-text-secondary">
              Transaction amount
            </p>

            <p className="mt-1 text-2xl font-bold tabular-nums">
              {isIncome ? "+" : "−"}
              {amount}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-border-default pt-5 sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-text-secondary">
              <CalendarDays size={19} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-text-secondary">
                Transaction date
              </p>

              <p className="mt-1 text-sm font-medium text-text-primary">
                {formatDate(transaction.transactionDate, locale)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-text-secondary">
              <Wallet size={19} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-text-secondary">
                {isIncome ? "Destination account" : "Source account"}
              </p>

              <p className="mt-1 truncate text-sm font-medium text-text-primary">
                {accountName || "Account"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default TransactionDetailSummary;
