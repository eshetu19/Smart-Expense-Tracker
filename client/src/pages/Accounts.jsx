
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  RefreshCw,
  Wallet,
  Landmark,
  CircleDollarSign,
  Eye,
  EyeOff,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";

import AccountForm from "../components/account/AccountForm";
import AccountList from "../components/account/AccountList";

import accountApi from "../api/account.api";
import userApi from "../api/user.api";
import { useBalanceVisibility } from "../context/BalanceVisibilityContext";
function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
}

function formatCurrency(cents, currency) {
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

function Accounts() {
  const { showBalances, toggleBalances } = useBalanceVisibility();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [defaultCurrency, setDefaultCurrency] = useState("ETB");
  const [showInactive, setShowInactive] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);

  const [confirmation, setConfirmation] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const loadAccounts = useCallback(async (signal) => {
    setLoading(true);
    setError("");

    try {
      const response = await accountApi.getAccounts(
        { includeInactive: showInactive },
        { signal }
      );

      if (signal.aborted) return;

      setAccounts(
        Array.isArray(response?.accounts)
          ? response.accounts
          : []
      );
    } catch (requestError) {
      if (
        signal.aborted ||
        requestError?.code === "ERR_CANCELED"
      ) {
        return;
      }

      setError(getErrorMessage(requestError));
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, [showInactive]);

  useEffect(() => {
    const controller = new AbortController();

    loadAccounts(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadAccounts, refreshKey]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPreferredCurrency() {
      try {
        const response = await userApi.getSettings({
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        const settings = response?.settings || response;

        if (settings?.preferredCurrency) {
          setDefaultCurrency(settings.preferredCurrency);
        }
      } catch (requestError) {
        if (
          requestError?.code !== "ERR_CANCELED" &&
          !controller.signal.aborted
        ) {
          setDefaultCurrency("ETB");
        }
      }
    }

    loadPreferredCurrency();

    return () => {
      controller.abort();
    };
  }, []);

  const activeAccounts = useMemo(
    () => accounts.filter((account) => account.isActive !== false),
    [accounts]
  );

  const inactiveCount = useMemo(
    () => accounts.filter((account) => account.isActive === false).length,
    [accounts]
  );

  const balanceByCurrency = useMemo(() => {
    return activeAccounts.reduce((totals, account) => {
      const currency = account.currency || "ETB";

      totals[currency] =
        (totals[currency] || 0) +
        Number(account.currentBalanceCents || 0);

      return totals;
    }, {});
  }, [activeAccounts]);

  const balanceSummary = useMemo(
    () =>
      Object.entries(balanceByCurrency).sort(([a], [b]) =>
        a.localeCompare(b)
      ),
    [balanceByCurrency]
  );

  const refreshAccounts = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  const openCreateForm = useCallback(() => {
    setEditingAccount(null);
    setFormOpen(true);
  }, []);

  const openEditForm = useCallback((account) => {
    setEditingAccount(account);
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    setFormOpen(false);
    setEditingAccount(null);
  }, []);

  const handleFormSuccess = useCallback(() => {
    closeForm();
    refreshAccounts();
  }, [closeForm, refreshAccounts]);

  const openConfirmation = useCallback((account, action) => {
    setActionError("");
    setConfirmation({ account, action });
  }, []);

  const closeConfirmation = useCallback(() => {
    if (actionLoading) return;

    setConfirmation(null);
    setActionError("");
  }, [actionLoading]);

  const handleAccountAction = useCallback(async () => {
    if (!confirmation || actionLoading) return;

    const { account, action } = confirmation;

    setActionLoading(true);
    setActionError("");

    try {
      if (action === "activate") {
        await accountApi.activateAccount(account._id);
      } else if (action === "deactivate") {
        await accountApi.deactivateAccount(account._id);
      } else if (action === "delete") {
        await accountApi.deleteAccount(account._id);
      }

      setConfirmation(null);
      setActionError("");
      refreshAccounts();
    } catch (requestError) {
      setActionError(getErrorMessage(requestError));
    } finally {
      setActionLoading(false);
    }
  }, [confirmation, actionLoading, refreshAccounts]);

  const confirmationContent = useMemo(() => {
    if (!confirmation) return null;

    const { account, action } = confirmation;

    if (action === "delete") {
      return {
        title: "Delete account?",
        message: `Are you sure you want to permanently delete "${account.name}"? This cannot be undone. Accounts with a non-zero balance or linked records cannot be deleted.`,
        confirmText: "Delete account",
      };
    }

    if (action === "deactivate") {
      return {
        title: "Deactivate account?",
        message: `Are you sure you want to deactivate "${account.name}"? It will no longer be available for new transactions. You can activate it again later.`,
        confirmText: "Deactivate account",
      };
    }

    return {
      title: "Activate account?",
      message: `Do you want to activate "${account.name}" again? It will become available for new transactions.`,
      confirmText: "Activate account",
    };
  }, [confirmation]);

  return (
    <MainLayout
      title="Accounts"
      description="Manage the accounts where you keep your money."
    >
      <div className="mx-auto w-full max-w-[1440px] space-y-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-navy-900">
              Your accounts
            </h2>

            <p className="mt-1 text-sm text-text-secondary">
              Manage cash, bank, mobile money, and savings accounts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
  variant="secondary"
  onClick={toggleBalances}
  aria-label={showBalances ? "Hide financial balances" : "Show financial balances"}
  aria-pressed={!showBalances}
>
  {showBalances ? (
    <Eye size={16} aria-hidden="true" />
  ) : (
    <EyeOff size={16} aria-hidden="true" />
  )}
  {showBalances ? "Hide balances" : "Show balances"}
</Button>
            <Button
              variant="secondary"
              onClick={refreshAccounts}
              disabled={loading}
            >
              <RefreshCw size={16} aria-hidden="true" />
              Refresh
            </Button>

            <Button onClick={openCreateForm}>
              <Plus size={17} aria-hidden="true" />
              Add account
            </Button>
          </div>
        </section>

        <section
          aria-label="Account overview"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          <Card padding="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-text-secondary">
                  Active accounts
                </p>

                <p className="mt-2 text-2xl font-semibold text-navy-900 tabular-nums">
                  {loading ? "—" : activeAccounts.length}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-surface-secondary text-navy-900">
                <Wallet size={21} aria-hidden="true" />
              </div>
            </div>
          </Card>

          <Card padding="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-text-secondary">
                  Inactive accounts
                </p>

                <p className="mt-2 text-2xl font-semibold text-navy-900 tabular-nums">
                  {loading ? "—" : inactiveCount}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-surface-secondary text-text-secondary">
                <Landmark size={21} aria-hidden="true" />
              </div>
            </div>
          </Card>

          <Card padding="p-5" className="sm:col-span-2 xl:col-span-1">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-income-subtle text-income-text">
                <CircleDollarSign size={21} aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm text-text-secondary">
                  Current balances
                </p>

                {loading ? (
                  <p className="mt-2 text-sm text-text-secondary">
                    Loading balances...
                  </p>
                ) : balanceSummary.length > 0 ? (
                  <div className="mt-2 space-y-1">
                    {balanceSummary.map(([currency, cents]) => (
                      <p
                        key={currency}
                        className="break-words text-base font-semibold text-navy-900 tabular-nums"
                      >
                        {showBalances
  ? formatCurrency(cents, currency)
  : "******"}
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-text-secondary">
                    No active account balances
                  </p>
                )}
              </div>
            </div>
          </Card>
        </section>

        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-navy-900">
              Account management
            </h3>

            <p className="mt-1 text-xs text-text-secondary">
              Account balances update automatically through transactions.
            </p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowInactive((current) => !current)}
          >
            {showInactive ? (
              <EyeOff size={15} aria-hidden="true" />
            ) : (
              <Eye size={15} aria-hidden="true" />
            )}

            {showInactive
              ? "Hide inactive accounts"
              : "Show inactive accounts"}
          </Button>
        </section>

        <AccountList
          accounts={accounts}
          loading={loading}
          error={error}
          showBalance={showBalances}
          onRetry={refreshAccounts}
          onAddAccount={openCreateForm}
          onEdit={openEditForm}
          onToggleStatus={(account) =>
            openConfirmation(
              account,
              account.isActive === false ? "activate" : "deactivate"
            )
          }
          onDelete={(account) =>
            openConfirmation(account, "delete")
          }
        />
      </div>

      <Modal
        isOpen={formOpen}
        onClose={closeForm}
        title={editingAccount ? "Edit account" : "Add account"}
        size="lg"
      >
        <AccountForm
          account={editingAccount}
          defaultCurrency={defaultCurrency}
          onSuccess={handleFormSuccess}
          onCancel={closeForm}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmation)}
        onClose={closeConfirmation}
        onConfirm={handleAccountAction}
        title={confirmationContent?.title}
        message={
          actionError ||
          confirmationContent?.message ||
          ""
        }
        confirmText={confirmationContent?.confirmText}
        loading={actionLoading}
        variant={
          confirmation?.action === "delete" ||
          confirmation?.action === "deactivate"
            ? "danger"
            : "primary"
        }
      />
    </MainLayout>
  );
}

export default Accounts;
