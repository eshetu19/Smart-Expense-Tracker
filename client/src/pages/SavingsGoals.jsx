
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  RefreshCw,
  Target,
  CheckCircle2,
  CirclePause,
  TrendingUp,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";

import SavingsGoalList from "../components/savingsGoal/SavingsGoalList";
import SavingsGoalForm from "../components/savingsGoal/SavingsGoalForm";

import savingsGoalApi from "../api/savingsGoal.api";
import accountApi from "../api/account.api";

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

function SavingsGoalSummary({ items }) {
  const activeGoals = items.filter(
    (item) => item.goal?.status === "ACTIVE"
  );

  const completedGoals = items.filter(
    (item) => item.goal?.status === "COMPLETED"
  );

  const totalSaved = activeGoals.reduce(
    (total, item) => total + Number(item.savedCents || 0),
    0
  );

  const totalTarget = activeGoals.reduce(
    (total, item) =>
      total + Number(item.goal?.targetAmountCents || 0),
    0
  );

  const averageProgress =
    activeGoals.length > 0
      ? activeGoals.reduce(
          (total, item) => total + Number(item.percent || 0),
          0
        ) / activeGoals.length
      : 0;

  const summaries = [
    {
      label: "Active goals",
      value: activeGoals.length,
      icon: Target,
      iconClass: "bg-surface-secondary text-navy-900",
    },
    {
      label: "Completed goals",
      value: completedGoals.length,
      icon: CheckCircle2,
      iconClass: "bg-income-subtle text-income-text",
    },
    {
      label: "Total saved",
      value: `${(totalSaved / 100).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      icon: TrendingUp,
      iconClass: "bg-income-subtle text-income-text",
    },
    {
      label: "Average progress",
      value: `${Math.round(averageProgress)}%`,
      icon: CirclePause,
      iconClass: "bg-surface-secondary text-text-secondary",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {summaries.map((summary) => {
        const Icon = summary.icon;

        return (
          <Card key={summary.label} padding="p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm text-text-secondary">
                  {summary.label}
                </p>

                <p className="mt-2 break-words text-2xl font-semibold text-navy-900 tabular-nums">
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

function SavingsGoals() {
  const [items, setItems] = useState([]);
  const [accounts, setAccounts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [showInactive, setShowInactive] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [confirmation, setConfirmation] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const loadData = useCallback(async (signal) => {
    setLoading(true);
    setError("");

    try {
      const [goalResult, accountResult] =
        await Promise.allSettled([
          savingsGoalApi.getSavingsGoals(
            { includeInactive: true },
            { signal }
          ),
          accountApi.getAccounts(
            { includeInactive: true },
            { signal }
          ),
        ]);

      if (signal.aborted) return;

      if (goalResult.status === "rejected") {
        throw goalResult.reason;
      }

      if (accountResult.status === "rejected") {
        throw accountResult.reason;
      }

      setItems(
        Array.isArray(goalResult.value?.items)
          ? goalResult.value.items
          : []
      );

      setAccounts(
        Array.isArray(accountResult.value?.accounts)
          ? accountResult.value.accounts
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

  const refreshGoals = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  const visibleItems = useMemo(
    () =>
      showInactive
        ? items
        : items.filter(
            (item) =>
              item.goal?.status === "ACTIVE" ||
              item.goal?.status === "PAUSED"
          ),
    [items, showInactive]
  );

  const inactiveCount = useMemo(
    () =>
      items.filter(
        (item) =>
          item.goal?.status !== "ACTIVE" &&
          item.goal?.status !== "PAUSED"
      ).length,
    [items]
  );

  const openCreateForm = useCallback(() => {
    setEditingGoal(null);
    setSubmitError("");
    setFormOpen(true);
  }, []);

  const openEditForm = useCallback((item) => {
    setEditingGoal(item?.goal || item);
    setSubmitError("");
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    if (submitting) return;

    setFormOpen(false);
    setEditingGoal(null);
    setSubmitError("");
  }, [submitting]);

  const handleFormSubmit = useCallback(
    async (payload) => {
      if (submitting) return;

      setSubmitting(true);
      setSubmitError("");

      try {
        if (editingGoal) {
          await savingsGoalApi.updateSavingsGoal(
            getId(editingGoal),
            payload
          );
        } else {
          await savingsGoalApi.createSavingsGoal(payload);
        }

        setFormOpen(false);
        setEditingGoal(null);
        refreshGoals();
      } catch (requestError) {
        setSubmitError(getErrorMessage(requestError));
      } finally {
        setSubmitting(false);
      }
    },
    [editingGoal, submitting, refreshGoals]
  );

  const openConfirmation = useCallback((goal, action) => {
    setActionError("");
    setConfirmation({
      goal: goal?.goal || goal,
      action,
    });
  }, []);

  const closeConfirmation = useCallback(() => {
    if (actionLoading) return;

    setConfirmation(null);
    setActionError("");
  }, [actionLoading]);

  const handleGoalAction = useCallback(async () => {
    if (!confirmation || actionLoading) return;

    const { goal, action } = confirmation;

    setActionLoading(true);
    setActionError("");

    try {
      const goalId = getId(goal);

      if (action === "delete") {
        await savingsGoalApi.deleteSavingsGoal(goalId);
      } else {
        await savingsGoalApi.changeSavingsGoalStatus(
          goalId,
          action
        );
      }

      setConfirmation(null);
      refreshGoals();
    } catch (requestError) {
      setActionError(getErrorMessage(requestError));
    } finally {
      setActionLoading(false);
    }
  }, [confirmation, actionLoading, refreshGoals]);

  const confirmationContent = useMemo(() => {
    if (!confirmation) return null;

    const { goal, action } = confirmation;

    if (action === "delete") {
      return {
        title: "Delete savings goal?",
        message: `Are you sure you want to permanently delete "${goal.name}"? Its contribution records will also be deleted. This action cannot be undone.`,
        confirmText: "Delete goal",
      };
    }

    if (action === "PAUSED") {
      return {
        title: "Pause savings goal?",
        message: `Do you want to pause "${goal.name}"? You can resume it later.`,
        confirmText: "Pause goal",
      };
    }

    if (action === "ACTIVE") {
      return {
        title: "Resume savings goal?",
        message: `Do you want to resume "${goal.name}"?`,
        confirmText: "Resume goal",
      };
    }

    return {
      title: "Cancel savings goal?",
      message: `Are you sure you want to cancel "${goal.name}"? This goal cannot be reactivated after cancellation.`,
      confirmText: "Cancel goal",
    };
  }, [confirmation]);

  const activeAccounts = accounts.filter(
    (account) => account.isActive !== false
  );

  return (
    <MainLayout
      title="Savings Goals"
      description="Set savings targets, track your progress, and work toward your financial goals."
    >
      <div className="mx-auto w-full max-w-[1440px] space-y-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-navy-900">
              Your savings goals
            </h2>

            <p className="mt-1 text-sm text-text-secondary">
              Turn your financial plans into achievable targets.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              onClick={refreshGoals}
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
              Create savings goal
            </Button>
          </div>
        </section>

        <section aria-label="Savings goal summary">
          <SavingsGoalSummary items={items} />
        </section>

        {activeAccounts.length === 0 && !loading && (
          <div className="rounded-xl border border-border-default bg-surface p-4">
            <p className="text-sm text-text-secondary">
              You need an active account before creating a savings goal.
              Create or activate an account first.
            </p>
          </div>
        )}

        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-navy-900">
              Goal management
            </h3>

            <p className="mt-1 text-xs text-text-secondary">
              {loading
                ? "Loading your savings goals..."
                : `${visibleItems.length} goal${visibleItems.length === 1 ? "" : "s"} displayed`}
            </p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowInactive((current) => !current)}
          >
            {showInactive
              ? "Hide completed and cancelled"
              : `Show completed and cancelled (${inactiveCount})`}
          </Button>
        </section>

        <SavingsGoalList
          items={visibleItems}
          accounts={accounts}
          loading={loading}
          error={error}
          onEdit={openEditForm}
          onChangeStatus={openConfirmation}
          onDelete={(goal) =>
            openConfirmation(goal, "delete")
          }
        />
      </div>

      <Modal
        isOpen={formOpen}
        onClose={closeForm}
        title={
          editingGoal
            ? "Edit savings goal"
            : "Create savings goal"
        }
        size="lg"
        closeOnOverlayClick={!submitting}
        closeOnEscape={!submitting}
      >
        <SavingsGoalForm
          goal={editingGoal}
          accounts={accounts}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmation)}
        onClose={closeConfirmation}
        onConfirm={handleGoalAction}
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

export default SavingsGoals;
