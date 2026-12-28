
import {
  Banknote,
  Building2,
  Ellipsis,
  Landmark,
  Pencil,
  PiggyBank,
  Smartphone,
  Trash2,
  Wallet,
  Power,
} from "lucide-react";

import Badge from "../common/Badge";

const ACCOUNT_ICONS = {
  CASH: Banknote,
  BANK: Landmark,
  MOBILE_MONEY: Smartphone,
  SAVINGS: PiggyBank,
  OTHER: Wallet,
};

const ACCOUNT_TYPE_LABELS = {
  CASH: "Cash",
  BANK: "Bank",
  MOBILE_MONEY: "Mobile money",
  SAVINGS: "Savings",
  OTHER: "Other",
};

function formatBalance(cents, currency) {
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

function AccountCard({
  account,
  showBalance = true,
  onEdit,
  onToggleStatus,
  onDelete,
}) {
  if (!account) return null;

  const Icon = ACCOUNT_ICONS[account.accountType] || Building2;
  const isActive = account.isActive !== false;

  const balance = formatBalance(
    account.currentBalanceCents,
    account.currency || "ETB"
  );

  return (
    <article className="group relative rounded-lg border border-border-default bg-surface p-4 transition-colors hover:border-navy-900/20 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-navy-900">
            <Icon size={21} aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-text-primary">
              {account.name}
            </h3>

            <p className="mt-1 text-xs text-text-secondary">
              {ACCOUNT_TYPE_LABELS[account.accountType] ||
                account.accountType}{" "}
              <span aria-hidden="true">·</span>{" "}
              {account.currency || "ETB"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Badge variant={isActive ? "success" : "neutral"}>
            {isActive ? "Active" : "Inactive"}
          </Badge>

          <div className="relative">
            <details className="group/menu">
              <summary
                aria-label={`Actions for ${account.name}`}
                className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-canvas hover:text-text-primary [&::-webkit-details-marker]:hidden"
              >
                <Ellipsis size={19} aria-hidden="true" />
              </summary>

              <div className="absolute right-0 top-10 z-20 w-44 rounded-lg border border-border-default bg-surface p-1 shadow-lg">
                <button
                  type="button"
                  onClick={(event) => {
                    event.currentTarget.closest("details")?.removeAttribute("open");
                    onEdit?.(account);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-left text-sm text-text-primary transition-colors hover:bg-canvas"
                >
                  <Pencil size={15} aria-hidden="true" />
                  Edit account
                </button>

                <button
                  type="button"
                  onClick={(event) => {
                    event.currentTarget.closest("details")?.removeAttribute("open");
                    onToggleStatus?.(account);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-left text-sm text-text-primary transition-colors hover:bg-canvas"
                >
                  <Power size={15} aria-hidden="true" />
                  {isActive ? "Deactivate" : "Activate"}
                </button>

                <div className="my-1 border-t border-border-default" />

                <button
                  type="button"
                  onClick={(event) => {
                    event.currentTarget.closest("details")?.removeAttribute("open");
                    onDelete?.(account);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-left text-sm text-expense-text transition-colors hover:bg-expense-subtle"
                >
                  <Trash2 size={15} aria-hidden="true" />
                  Delete account
                </button>
              </div>
            </details>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <p className="text-xs font-medium text-text-secondary">
          Current balance
        </p>

        <p className="mt-1 break-words text-2xl font-semibold tracking-tight text-text-primary tabular-nums">
          {showBalance ? balance : "••••••"}
        </p>
      </div>

      {!isActive && (
        <p className="mt-3 text-xs text-text-secondary">
          This account is inactive and cannot be used for new transactions.
        </p>
      )}
    </article>
  );
}

export default AccountCard;
