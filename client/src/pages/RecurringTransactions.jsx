
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  RefreshCw,
  Repeat,
  Play,
  Pause,
  CheckCircle2,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";

import RecurringList from "../components/recurring/RecurringList";
import RecurringForm from "../components/recurring/RecurringForm";

import recurringTransactionApi from "../api/recurringTransaction.api";
import accountApi from "../api/account.api";
import categoryApi from "../api/category.api";

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
}

function getId(item) {
  if (!item) return null;

  return item._id || item.id || null;
}

function RecurringSummary({ items }) {
  const activeCount = items.filter(
    (item) => item.isActive !== false
  ).length;

  const pausedCount = items.filter(
    (item) => item.isActive === false
  ).length;

  const summaries = [
    {
      label: "Total recurring transactions",
      value: items.length,
      icon: Repeat,
      iconClass: "bg-surface-secondary text-navy-900",
    },
    {
      label: "Active",
      value: activeCount,
      icon: CheckCircle2,
      iconClass: "bg-income-subtle text-income-text",
    },
    {
      label: "Paused",
      value: pausedCount,
      icon: Pause,
      iconClass: "bg-surface-secondary text-text-secondary",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {summaries.map((summary) => {
        const Icon = summary.icon;

        return (
          <Card key={summary.label} padding="p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm text-text-secondary">
                  {summary.label}
                </p>

                <p className="mt-2 text-2xl font-semibold text-navy-900 tabular-nums">
                  {summary.value}
                </p>
              </div>

              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${summary.iconClass}`}
              >
                <Icon size={21} aria-hidden="true" />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function RecurringTransactions() {
  const [items, setItems] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [showInactive, setShowInactive] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingRecurring, setEditingRecurring] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [confirmation, setConfirmation] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const loadData = useCallback(async (signal) => {
    setLoading(true);
    setError("");

    try {
      const [recurringResult, accountResult, categoryResult] =
        await Promise.allSettled([
          recurringTransactionApi.getRecurringTransactions(
            { includeInactive: true },
            { signal }
          ),
          accountApi.getAccounts(
            { includeInactive: true },
            { signal }
          ),
          categoryApi.getCategories(
            { includeInactive: true },
            { signal }
          ),
        ]);

      if (signal.aborted) return;

      if (recurringResult.status === "rejected") {
        throw recurringResult.reason;
      }

      if (accountResult.status === "rejected") {
        throw accountResult.reason;
      }

      if (categoryResult.status === "rejected") {
        throw categoryResult.reason;
      }

      setItems(
        Array.isArray(recurringResult.value?.items)
          ? recurringResult.value.items
          : []
      );

      setAccounts(
        Array.isArray(accountResult.value?.accounts)
          ? accountResult.value.accounts
          : []
      );

      setCategories(
        Array.isArray(categoryResult.value?.categories)
          ? categoryResult.value.categories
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
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    loadData(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadData, refreshKey]);

  const refreshRecurring = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  const visibleItems = useMemo(
    () =>
      showInactive
        ? items
        : items.filter((item) => item.isActive !== false),
    [items, showInactive]
  );

  const pausedCount = useMemo(
    () => items.filter((item) => item.isActive === false).length,
    [items]
  );

  const activeAccounts = useMemo(
    () => accounts.filter((account) => account.isActive !== false),
    [accounts]
  );

  const openCreateForm = useCallback(() => {
    setEditingRecurring(null);
    setSubmitError("");
    setFormOpen(true);
  }, []);

  const openEditForm = useCallback((recurring) => {
    setEditingRecurring(recurring);
    setSubmitError("");
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    if (submitting) return;

    setFormOpen(false);
    setEditingRecurring(null);
    setSubmitError("");
  }, [submitting]);

  const handleFormSubmit = useCallback(
    async (payload) => {
      if (submitting) return;

      setSubmitting(true);
      setSubmitError("");

      try {
        if (editingRecurring) {
          await recurringTransactionApi.updateRecurringTransaction(
            getId(editingRecurring),
            payload
          );
        } else {
          await recurringTransactionApi.createRecurringTransaction(
            payload
          );
        }

        setFormOpen(false);
        setEditingRecurring(null);
        refreshRecurring();
      } catch (requestError) {
        setSubmitError(getErrorMessage(requestError));
      } finally {
        setSubmitting(false);
      }
    },
    [editingRecurring, submitting, refreshRecurring]
  );

  const openConfirmation = useCallback((recurring, action) => {
    setActionError("");
    setConfirmation({
      recurring,
      action,
    });
  }, []);

  const closeConfirmation = useCallback(() => {
    if (actionLoading) return;

    setConfirmation(null);
    setActionError("");
  }, [actionLoading]);

  const handleRecurringAction = useCallback(async () => {
    if (!confirmation || actionLoading) return;

    const { recurring, action } = confirmation;

    setActionLoading(true);
    setActionError("");

    try {
      const recurringId = getId(recurring);

      if (action === "delete") {
        await recurringTransactionApi.deleteRecurringTransaction(
          recurringId
        );
      } else if (action === "pause") {
        await recurringTransactionApi.pauseRecurringTransaction(
          recurringId
        );
      } else if (action === "resume") {
        await recurringTransactionApi.resumeRecurringTransaction(
          recurringId
        );
      }

      setConfirmation(null);
      refreshRecurring();
    } catch (requestError) {
      setActionError(getErrorMessage(requestError));
    } finally {
      setActionLoading(false);
    }
  }, [confirmation, actionLoading, refreshRecurring]);

  const confirmationContent = useMemo(() => {
    if (!confirmation) return null;

    const { recurring, action } = confirmation;

    if (action === "delete") {
      return {
        title: "Delete recurring transaction?",
        message: `Are you sure you want to permanently delete "${recurring.title}"? This action cannot be undone.`,
        confirmText: "Delete",
      };
    }

    if (action === "pause") {
      return {
        title: "Pause recurring transaction?",
        message: `Do you want to pause "${recurring.title}"? It will stop generating transactions until you resume it.`,
        confirmText: "Pause",
      };
    }

    return {
      title: "Resume recurring transaction?",
      message: `Do you want to resume "${recurring.title}"?`,
      confirmText: "Resume",
    };
  }, [confirmation]);

  return (
    <MainLayout
      title="Recurring Transactions"
      description="Manage your regular income and expenses automatically."
    >
      <div className="mx-auto w-full max-w-[1440px] space-y-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-navy-900">
              Your recurring transactions
            </h2>

            <p className="mt-1 text-sm text-text-secondary">
              Keep track of scheduled income and regular expenses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              onClick={refreshRecurring}
              disabled={loading}
            >
              <RefreshCw size={16} aria-hidden="true" />
              Refresh
            </Button>

            <Button
              onClick={openCreateForm}
              disabled={activeAccounts.length === 0}
            >
              <Plus size={17} aria-hidden="true" />
              Create recurring transaction
            </Button>
          </div>
        </section>

        <section aria-label="Recurring transaction summary">
          <RecurringSummary items={items} />
        </section>

        {activeAccounts.length === 0 && !loading && (
          <div className="rounded-xl border border-border-default bg-surface p-4">
            <p className="text-sm text-text-secondary">
              You need an active account before creating a recurring
              transaction. Create or activate an account first.
            </p>
          </div>
        )}

        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-navy-900">
              Transaction management
            </h3>

            <p className="mt-1 text-xs text-text-secondary">
              {loading
                ? "Loading recurring transactions..."
                : `${visibleItems.length} transaction${visibleItems.length === 1 ? "" : "s"} displayed`}
            </p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowInactive((current) => !current)}
          >
            {showInactive
              ? "Hide paused transactions"
              : `Show paused transactions (${pausedCount})`}
          </Button>
        </section>

        <RecurringList
          items={visibleItems}
          accounts={accounts}
          categories={categories}
          loading={loading}
          error={error}
          onRetry={refreshRecurring}
          onEdit={openEditForm}
          onPause={(recurring) =>
            openConfirmation(recurring, "pause")
          }
          onResume={(recurring) =>
            openConfirmation(recurring, "resume")
          }
          onDelete={(recurring) =>
            openConfirmation(recurring, "delete")
          }
        />
      </div>

      <Modal
        isOpen={formOpen}
        onClose={closeForm}
        title={
          editingRecurring
            ? "Edit recurring transaction"
            : "Create recurring transaction"
        }
        size="lg"
        closeOnOverlayClick={!submitting}
        closeOnEscape={!submitting}
      >
        <RecurringForm
          recurring={editingRecurring}
          accounts={accounts}
          categories={categories}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmation)}
        onClose={closeConfirmation}
        onConfirm={handleRecurringAction}
        title={confirmationContent?.title}
        message={
          actionError ||
          confirmationContent?.message ||
          ""
        }
        confirmText={confirmationContent?.confirmText}
        loading={actionLoading}
        variant="danger"
      />
    </MainLayout>
  );
}

export default RecurringTransactions;
