
import { Wallet } from "lucide-react";

import AccountCard from "./AccountCard";
import Button from "../common/Button";
import EmptyState from "../common/EmptyState";
import Loader from "../common/Loader";

function AccountList({
  accounts = [],
  loading = false,
  error = "",
  showBalance = true,
  onRetry,
  onAddAccount,
  onEdit,
  onToggleStatus,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader label="Loading accounts..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-expense/30 bg-expense-subtle p-6 text-center">
        <p className="text-sm font-medium text-expense-text">
          {error}
        </p>

        {onRetry && (
          <Button
            variant="secondary"
            size="sm"
            onClick={onRetry}
            className="mt-4"
          >
            Try again
          </Button>
        )}
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <EmptyState
        icon={Wallet}
        title="No accounts yet"
        description="Create your first account to start tracking where your money is stored. You can add cash, bank, mobile money, and savings accounts."
        action={{
          label: "Create your first account",
          onClick: onAddAccount,
        }}
      />
    );
  }

  return (
    <section aria-label="Your accounts">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            Your accounts
          </h2>

          <p className="mt-1 text-xs text-text-secondary">
            {accounts.length}{" "}
            {accounts.length === 1 ? "account" : "accounts"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {accounts.map((account) => (
          <AccountCard
            key={account._id}
            account={account}
            showBalance={showBalance}
            onEdit={onEdit}
            onToggleStatus={onToggleStatus}
            onDelete={onDelete}
          />
        ))}
      </div>
    </section>
  );
}

export default AccountList;
