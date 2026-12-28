
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  RefreshCw,
  Wallet,
  CircleDollarSign,
  Eye,
  EyeOff,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";

import BudgetList from "../components/budget/BudgetList";
import BudgetForm from "../components/budget/BudgetForm";

import budgetApi from "../api/budget.api";
import categoryApi from "../api/category.api";
import userApi from "../api/user.api";
import { useBalanceVisibility } from "../context/BalanceVisibilityContext";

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

function BudgetSummary({ budgets, progressByBudget, showBalances }) {
  const monthlyBudgets = budgets.filter(
    (budget) =>
      budget.isActive !== false &&
      budget.period === "MONTHLY"
  );

  const summaries = monthlyBudgets.reduce((result, budget) => {
    const currency = budget.currency || "ETB";

    if (!result[currency]) {
      result[currency] = {
        allocated: 0,
        spent: 0,
        remaining: 0,
      };
    }

    const progress =
      progressByBudget[getId(budget)] || {};

    result[currency].allocated += Number(
      budget.amountCents || 0
    );

    result[currency].spent += Number(
      progress.spentCents || 0
    );

    result[currency].remaining += Number(
      progress.remainingCents ??
      budget.amountCents ??
      0
    );

    return result;
  }, {});

  const entries = Object.entries(summaries).sort(
    ([a], [b]) => a.localeCompare(b)
  );

  if (entries.length === 0) {
    return (
      <Card padding="p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-surface-secondary text-navy-900">
            <CircleDollarSign size={21} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-navy-900">
              Monthly budget overview
            </h3>
            <p className="mt-1 text-sm text-text-secondary">
              Your monthly budget totals will appear here.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {entries.map(([currency, summary]) => (
        <Card key={currency} padding="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-navy-900">
              Monthly overview
            </h3>
            <span className="rounded-full bg-surface-secondary px-3 py-1 text-xs font-semibold text-text-secondary">
              {currency}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <p className="text-sm text-text-secondary">
                Monthly allocation
              </p>
              <p className="mt-2 break-words text-xl font-semibold text-navy-900 tabular-nums">
                {showBalances
                  ? formatCurrency(summary.allocated, currency)
                  : "••••••"}
              </p>
            </div>

            <div>
              <p className="text-sm text-text-secondary">
                Spent so far
              </p>
              <p className="mt-2 break-words text-xl font-semibold text-expense-text tabular-nums">
                {showBalances
                  ? formatCurrency(summary.spent, currency)
                  : "••••••"}
              </p>
            </div>

            <div>
              <p className="text-sm text-text-secondary">
                Remaining
              </p>
              <p className="mt-2 break-words text-xl font-semibold text-income-text tabular-nums">
                {showBalances
                  ? formatCurrency(summary.remaining, currency)
                  : "••••••"}
              </p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function Budgets() {
  const { showBalances, toggleBalances } =
    useBalanceVisibility();

  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [progressByBudget, setProgressByBudget] = useState({});
  const [defaultCurrency, setDefaultCurrency] = useState("ETB");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [showInactive, setShowInactive] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [confirmation, setConfirmation] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const categoryById = useMemo(() => {
    return categories.reduce((result, category) => {
      const id = getId(category);

      if (id) {
        result[String(id)] = category.name;
      }

      return result;
    }, {});
  }, [categories]);

  const visibleBudgets = useMemo(
    () =>
      showInactive
        ? budgets
        : budgets.filter((budget) => budget.isActive !== false),
    [budgets, showInactive]
  );

  const inactiveCount = useMemo(
    () =>
      budgets.filter((budget) => budget.isActive === false).length,
    [budgets]
  );

  const loadBudgets = useCallback(async (signal) => {
    setLoading(true);
    setError("");

    try {
      const [budgetResult, categoryResult, settingsResult] =
        await Promise.allSettled([
          budgetApi.getBudgets(
            { includeInactive: true },
            { signal }
          ),
          categoryApi.getCategories(
            { transactionType: "EXPENSE" },
            { signal }
          ),
          userApi.getSettings({ signal }),
        ]);

      if (signal.aborted) return;

      if (budgetResult.status === "rejected") {
        throw budgetResult.reason;
      }

      if (categoryResult.status === "rejected") {
        throw categoryResult.reason;
      }

      const loadedBudgets =
        budgetResult.value?.budgets || [];

      setBudgets(loadedBudgets);
      setCategories(categoryResult.value?.categories || []);

      if (settingsResult.status === "fulfilled") {
        const settings =
          settingsResult.value?.settings || settingsResult.value;

        if (settings?.preferredCurrency) {
          setDefaultCurrency(settings.preferredCurrency);
        }
      }

      const progressResults = await Promise.allSettled(
        loadedBudgets.map(async (budget) => {
          const id = getId(budget);

          if (!id) return null;

          const response = await budgetApi.getBudgetProgress(
            id,
            { signal }
          );

          return {
            id: String(id),
            progress: response?.progress || null,
          };
        })
      );

      if (signal.aborted) return;

      const nextProgress = {};

      progressResults.forEach((result) => {
        if (
          result.status === "fulfilled" &&
          result.value?.id &&
          result.value.progress
        ) {
          nextProgress[result.value.id] =
            result.value.progress;
        }
      });

      setProgressByBudget(nextProgress);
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

    loadBudgets(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadBudgets, refreshKey]);

  const refreshBudgets = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  const openCreateForm = useCallback(() => {
    setEditingBudget(null);
    setSubmitError("");
    setFormOpen(true);
  }, []);

  const openEditForm = useCallback((budget) => {
    setEditingBudget(budget);
    setSubmitError("");
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    if (submitting) return;

    setFormOpen(false);
    setEditingBudget(null);
    setSubmitError("");
  }, [submitting]);

  const handleFormSubmit = useCallback(
    async (payload) => {
      if (submitting) return;

      setSubmitting(true);
      setSubmitError("");

      try {
        if (editingBudget) {
          await budgetApi.updateBudget(
            getId(editingBudget),
            payload
          );
        } else {
          await budgetApi.createBudget(payload);
        }

        setFormOpen(false);
        setEditingBudget(null);
        refreshBudgets();
      } catch (requestError) {
        setSubmitError(getErrorMessage(requestError));
      } finally {
        setSubmitting(false);
      }
    },
    [editingBudget, submitting, refreshBudgets]
  );

  const openConfirmation = useCallback((budget, action) => {
    setActionError("");
    setConfirmation({ budget, action });
  }, []);

  const closeConfirmation = useCallback(() => {
    if (actionLoading) return;

    setConfirmation(null);
    setActionError("");
  }, [actionLoading]);

  const handleBudgetAction = useCallback(async () => {
    if (!confirmation || actionLoading) return;

    const { budget, action } = confirmation;
    const budgetId = getId(budget);

    setActionLoading(true);
    setActionError("");

    try {
      if (action === "deactivate") {
        await budgetApi.deactivateBudget(budgetId);
      } else if (action === "delete") {
        await budgetApi.deleteBudget(budgetId);
      }

      setConfirmation(null);
      refreshBudgets();
    } catch (requestError) {
      setActionError(getErrorMessage(requestError));
    } finally {
      setActionLoading(false);
    }
  }, [confirmation, actionLoading, refreshBudgets]);

  const confirmationContent = useMemo(() => {
    if (!confirmation) return null;

    const { budget, action } = confirmation;

    if (action === "delete") {
      return {
        title: "Delete budget?",
        message: `Are you sure you want to permanently delete "${budget.name}"? This action cannot be undone.`,
        confirmText: "Delete budget",
      };
    }

    return {
      title: "Deactivate budget?",
      message: `Are you sure you want to deactivate "${budget.name}"? It will no longer be included in your active budgets.`,
      confirmText: "Deactivate budget",
    };
  }, [confirmation]);

  return (
    <MainLayout
      title="Budgets"
      description="Set category limits, monitor spending thresholds, and track monthly allocations."
    >
      <div className="mx-auto w-full max-w-[1440px] space-y-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-navy-900">
              Your budgets
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Monitor spending and keep your expenses within limits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              onClick={toggleBalances}
              aria-label={
                showBalances
                  ? "Hide financial balances"
                  : "Show financial balances"
              }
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
              onClick={refreshBudgets}
              disabled={loading}
            >
              <RefreshCw size={16} aria-hidden="true" />
              Refresh
            </Button>

            <Button onClick={openCreateForm}>
              <Plus size={17} aria-hidden="true" />
              Create budget
            </Button>
          </div>
        </section>

        <section aria-label="Monthly budget summary">
          <BudgetSummary
            budgets={budgets}
            progressByBudget={progressByBudget}
            showBalances={showBalances}
          />
        </section>

        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-navy-900">
              Budget management
            </h3>
            <p className="mt-1 text-xs text-text-secondary">
              {loading
                ? "Loading your budgets..."
                : `${visibleBudgets.length} budget${visibleBudgets.length === 1 ? "" : "s"} displayed`}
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
              ? "Hide inactive budgets"
              : `Show inactive budgets (${inactiveCount})`}
          </Button>
        </section>

        <BudgetList
          budgets={visibleBudgets}
          progressByBudget={progressByBudget}
          categoryById={categoryById}
          loading={loading}
          error={error}
          onRetry={refreshBudgets}
          onEdit={openEditForm}
          onDeactivate={(budget) =>
            openConfirmation(budget, "deactivate")
          }
          onDelete={(budget) =>
            openConfirmation(budget, "delete")
          }
        />
      </div>

      <Modal
        isOpen={formOpen}
        onClose={closeForm}
        title={editingBudget ? "Edit budget" : "Create budget"}
        size="lg"
        closeOnOverlayClick={!submitting}
        closeOnEscape={!submitting}
      >
        <BudgetForm
          budget={editingBudget}
          categories={categories}
          defaultCurrency={defaultCurrency}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmation)}
        onClose={closeConfirmation}
        onConfirm={handleBudgetAction}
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

export default Budgets;
