
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Eye,
  EyeOff,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";
import Button from "../components/common/Button";
import StatCard from "../components/dashboards/StatCard";
import RecentTransactions from "../components/dashboards/RecentTransactions";
import BudgetProgressWidget from "../components/dashboards/BudgetProgressWidget";
import SavingsGoalWidget from "../components/dashboards/SavingsGoalWidget";
import IncomeExpenseChart from "../components/dashboards/IncomeExpenseChart";
import SpendingInsight from "../components/dashboards/SpendingInsight";

import dashboardApi from "../api/dashboard.api";
import { useBalanceVisibility } from "../context/BalanceVisibilityContext";

const createSectionState = () => ({
  data: null,
  loading: true,
  error: null,
});

const initialDashboardState = () => ({
  summary: createSectionState(),
  chart: createSectionState(),
  transactions: createSectionState(),
  budgets: createSectionState(),
  goals: createSectionState(),
  spending: createSectionState(),
});

const getErrorMessage = (error) => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.message) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
};

const getId = (item) => {
  if (!item) return null;

  return item.id || item._id || null;
};

const getAccountCurrency = (account, accountsById) => {
  if (!account) return null;

  if (typeof account === "object" && account.currency) {
    return account.currency;
  }

  const accountId =
    typeof account === "object"
      ? getId(account)
      : account;

  return accountId
    ? accountsById.get(String(accountId))?.currency || null
    : null;
};

const getMonthKey = (year, month) => {
  return `${year}-${String(month).padStart(2, "0")}`;
};

const buildMonthlyChartData = (items, locale) => {
  if (!Array.isArray(items)) return [];

  const currencyGroups = new Map();

  items.forEach((item) => {
    const year = Number(item?._id?.year);
    const month = Number(item?._id?.month);
    const type = item?._id?.type;
    const currency = item?._id?.currency;
    const total = item?.total;

    if (
      !Number.isInteger(year) ||
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12 ||
      !["INCOME", "EXPENSE"].includes(type) ||
      typeof currency !== "string" ||
      !currency.trim() ||
      !Number.isSafeInteger(total) ||
      total < 0
    ) {
      return;
    }

    if (!currencyGroups.has(currency)) {
      currencyGroups.set(currency, new Map());
    }

    const monthlyTotals = currencyGroups.get(currency);
    const key = getMonthKey(year, month);

    const existing = monthlyTotals.get(key) || {
      incomeCents: 0,
      expenseCents: 0,
    };

    if (type === "INCOME") {
      existing.incomeCents += total;
    } else {
      existing.expenseCents += total;
    }

    monthlyTotals.set(key, existing);
  });

  const now = new Date();
  const result = [];

  for (const [currency, monthlyTotals] of currencyGroups) {
    const months = [];

    for (let offset = 5; offset >= 0; offset -= 1) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - offset,
        1
      );

      const key = getMonthKey(
        date.getFullYear(),
        date.getMonth() + 1
      );

      const totals = monthlyTotals.get(key) || {
        incomeCents: 0,
        expenseCents: 0,
      };

      months.push({
        label: new Intl.DateTimeFormat(locale, {
          month: "short",
        }).format(date),
        incomeCents: totals.incomeCents,
        expenseCents: totals.expenseCents,
      });
    }

    result.push({
      currency,
      data: months,
    });
  }

  return result;
};

const mapRecentTransactions = (transactions, accountsById) => {
  if (!Array.isArray(transactions)) return [];

  return transactions.map((transaction) => {
    const account =
      transaction.transactionType === "INCOME"
        ? transaction.toAccount
        : transaction.fromAccount;

    return {
      ...transaction,
      id: getId(transaction),
      type: transaction.transactionType,
      currency: getAccountCurrency(account, accountsById),
    };
  });
};

const mapBudgets = (items) => {
  if (!Array.isArray(items)) return [];

  return items.map((item) => ({
    id: item.budgetId || getId(item),
    name:
      item.name ||
      item.category?.name ||
      "Unnamed budget",
    category: item.category,
    spentCents: item.spentCents,
    limitCents: item.amountCents,
    currency: item.currency,
    periodLabel:
      item.startDate && item.endDate
        ? `${item.startDate} – ${item.endDate}`
        : undefined,
  }));
};

const mapSavingsGoals = (items, accountsById, fallbackCurrency) => {
  if (!Array.isArray(items)) return [];

  return items.map((item, index) => {
    const goal = item.goal || item;

    return {
      id: getId(goal) || `goal-${index}`,
      name: goal.name,
      savedCents: item.savedCents,
      targetCents: goal.targetAmountCents,
      currency:
        getAccountCurrency(goal.account, accountsById) ||
        fallbackCurrency,
      targetDate: goal.targetDate,
    };
  });
};

const mapSpendingCategories = (items) => {
  if (!Array.isArray(items)) return [];

  return items.map((item) => ({
    id: item._id || item.category?._id || item.category?.id,
    name: item.category?.name || "Uncategorized",
    amountCents: item.total,
  }));
};

const getCurrentPeriodLabel = (locale) => {
  return new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  }).format(new Date());
};

function Dashboard() {
  const navigate = useNavigate();
  const { showBalances, toggleBalances } = useBalanceVisibility();

  const [dashboardState, setDashboardState] = useState(
    initialDashboardState
  );

  const [refreshKey, setRefreshKey] = useState(0);

  const locale = "en-US";

  const updateSection = useCallback((section, updates) => {
    setDashboardState((current) => ({
      ...current,
      [section]: {
        ...current[section],
        ...updates,
      },
    }));
  }, []);

  const retryDashboard = useCallback(() => {
    setDashboardState(initialDashboardState());
    setRefreshKey((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const loadDashboard = async () => {
      const requests = [
        {
          section: "summary",
          request: dashboardApi.getDashboardSummary({ signal }),
        },
        {
          section: "chart",
          request: dashboardApi.getMonthlySummary(6, { signal }),
        },
        {
          section: "budgets",
          request: dashboardApi.getBudgetPerformance({ signal }),
        },
        {
          section: "goals",
          request: dashboardApi.getSavingsProgress({ signal }),
        },
        {
          section: "accounts",
          request: dashboardApi.getAccounts({ signal }),
        },
      ];

      const results = await Promise.allSettled(
        requests.map((item) => item.request)
      );

      if (signal.aborted) return;

      const resultBySection = new Map();

      requests.forEach((request, index) => {
        resultBySection.set(request.section, results[index]);
      });

      const summaryResult = resultBySection.get("summary");
      const chartResult = resultBySection.get("chart");
      const budgetsResult = resultBySection.get("budgets");
      const goalsResult = resultBySection.get("goals");
      const accountsResult = resultBySection.get("accounts");

      let summary = null;
      let accounts = [];

      if (summaryResult.status === "fulfilled") {
        summary = summaryResult.value;

        updateSection("summary", {
          data: summary,
          loading: false,
          error: null,
        });
      } else {
        updateSection("summary", {
          loading: false,
          error: getErrorMessage(summaryResult.reason),
        });
      }

      if (accountsResult.status === "fulfilled") {
        accounts = accountsResult.value?.accounts || [];
      }

      const accountsById = new Map(
        accounts.map((account) => [
          String(getId(account)),
          account,
        ])
      );

      const currencies = [
        ...new Set(
          accounts
            .map((account) => account.currency)
            .filter(
              (currency) =>
                typeof currency === "string" &&
                currency.trim().length > 0
            )
        ),
      ];

      const hasSingleCurrency = currencies.length === 1;
      const dashboardCurrency = hasSingleCurrency
        ? currencies[0]
        : null;

      if (chartResult.status === "fulfilled") {
        const chartItems = chartResult.value?.items || [];

        updateSection("chart", {
          data: buildMonthlyChartData(chartItems, locale),
          loading: false,
          error: null,
        });
      } else {
        updateSection("chart", {
          loading: false,
          error: getErrorMessage(chartResult.reason),
        });
      }

      if (budgetsResult.status === "fulfilled") {
        const budgetItems = budgetsResult.value?.items || [];

        updateSection("budgets", {
          data: mapBudgets(budgetItems),
          loading: false,
          error: null,
        });
      } else {
        updateSection("budgets", {
          loading: false,
          error: getErrorMessage(budgetsResult.reason),
        });
      }

      if (goalsResult.status === "fulfilled") {
        const goalItems = goalsResult.value?.items || [];

        updateSection("goals", {
          data: mapSavingsGoals(
            goalItems,
            accountsById,
            dashboardCurrency
          ),
          loading: false,
          error: null,
        });
      } else {
        updateSection("goals", {
          loading: false,
          error: getErrorMessage(goalsResult.reason),
        });
      }

      if (summary) {
        const recentTransactions = mapRecentTransactions(
          summary.recentTransactions,
          accountsById
        );

        updateSection("transactions", {
          data: recentTransactions,
          loading: false,
          error: null,
        });

        if (
          summary.period?.startDate &&
          summary.period?.endDate
        ) {
          try {
            const categoryResult =
              await dashboardApi.getCategoryBreakdown(
                {
                  startDate: new Date(
                    summary.period.startDate
                  ).toISOString(),
                  endDate: new Date(
                    summary.period.endDate
                  ).toISOString(),
                  transactionType: "EXPENSE",
                },
                { signal }
              );

            if (signal.aborted) return;

            updateSection("spending", {
              data: mapSpendingCategories(
                categoryResult?.items
              ),
              loading: false,
              error: null,
            });
          } catch (error) {
            if (signal.aborted || error?.code === "ERR_CANCELED") {
              return;
            }

            updateSection("spending", {
              loading: false,
              error: getErrorMessage(error),
            });
          }
        } else {
          updateSection("spending", {
            loading: false,
            error: "The dashboard period is unavailable.",
          });
        }
      } else {
        updateSection("transactions", {
          loading: false,
          error:
            "Recent transactions are unavailable because the dashboard summary could not be loaded.",
        });

        updateSection("spending", {
          loading: false,
          error:
            "Spending insights are unavailable because the dashboard summary could not be loaded.",
        });
      }
    };

    loadDashboard();

    return () => {
      controller.abort();
    };
  }, [refreshKey, updateSection]);

  const summary = dashboardState.summary.data;

  const currencySummaries = useMemo(() => {
    if (!Array.isArray(summary?.currencies)) {
      return [];
    }

    return summary.currencies.filter((item) => {
      return (
        typeof item.currency === "string" &&
        item.currency.trim().length > 0 &&
        Number.isSafeInteger(item.income?.total) &&
        item.income.total >= 0 &&
        Number.isSafeInteger(item.expense?.total) &&
        item.expense.total >= 0 &&
        Number.isSafeInteger(item.netCents)
      );
    });
  }, [summary]);

  const summaryCurrency = useMemo(() => {
    const transactionCurrencies = [
      ...new Set(
        (dashboardState.transactions.data || [])
          .map((transaction) => transaction.currency)
          .filter(Boolean)
      ),
    ];

    return transactionCurrencies.length === 1
      ? transactionCurrencies[0]
      : null;
  }, [dashboardState.transactions.data]);

  const periodLabel = getCurrentPeriodLabel(locale);

  const openTransactions = useCallback(() => {
    navigate("/transactions");
  }, [navigate]);

  const openBudgets = useCallback(() => {
    navigate("/budgets");
  }, [navigate]);

  const openGoals = useCallback(() => {
    navigate("/goals");
  }, [navigate]);

  const openIncomeForm = useCallback(() => {
    navigate("/transactions", {
      state: {
        openCreateTransaction: true,
        transactionType: "INCOME",
      },
    });
  }, [navigate]);

  const openExpenseForm = useCallback(() => {
    navigate("/transactions", {
      state: {
        openCreateTransaction: true,
        transactionType: "EXPENSE",
      },
    });
  }, [navigate]);

  return (
    <MainLayout
      title="Dashboard"
      description="Your financial overview at a glance."
    >
      <div className="mx-auto w-full max-w-[1440px] space-y-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-text-secondary">
              Financial overview
            </p>
            <h2 className="mt-1 text-xl font-semibold text-navy-900">
              {periodLabel}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="md"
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
              size="md"
              onClick={retryDashboard}
            >
              <RefreshCw size={16} aria-hidden="true" />
              Refresh
            </Button>

            <Button
              variant="secondary"
              size="md"
              onClick={openIncomeForm}
            >
              <ArrowDownLeft size={17} aria-hidden="true" />
              Add Income
            </Button>

            <Button
              size="md"
              onClick={openExpenseForm}
            >
              <ArrowUpRight size={17} aria-hidden="true" />
              Add Expense
            </Button>
          </div>
        </section>

        <section
          aria-label="Financial summary"
          className="space-y-6"
        >
          {!dashboardState.summary.loading &&
            !dashboardState.summary.error && (
              <>
                {currencySummaries.length > 0 ? (
                  <div className="space-y-6">
                    {currencySummaries.map((item) => (
                      <section
                        key={item.currency}
                        className="space-y-3"
                        aria-label={`Financial summary in ${item.currency}`}
                      >
                        <h3 className="text-sm font-semibold text-text-secondary">
                          {item.currency} Overview
                        </h3>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                          <StatCard
                            title="Total Income"
                            amount={item.income.total / 100}
                            currency={item.currency}
                            locale={locale}
                            icon={TrendingUp}
                            accent="income"
                            showBalance={showBalances}
                          />

                          <StatCard
                            title="Total Expenses"
                            amount={item.expense.total / 100}
                            currency={item.currency}
                            locale={locale}
                            icon={TrendingDown}
                            accent="expense"
                            showBalance={showBalances}
                          />

                          <StatCard
                            title="Net Balance"
                            amount={item.netCents / 100}
                            currency={item.currency}
                            locale={locale}
                            icon={Wallet}
                            accent="navy"
                            showBalance={showBalances}
                          />
                        </div>
                      </section>
                    ))}
                  </div>
                ) : (
                  <div
                    className="rounded-lg border border-border-default bg-surface px-4 py-3 text-sm text-text-secondary"
                    role="status"
                  >
                    {Array.isArray(summary?.currencies)
                      ? "No completed income or expense transactions are available for this month."
                      : "Currency-separated financial summary data is unavailable. Please refresh the dashboard."}
                  </div>
                )}
              </>
            )}
        </section>

        {dashboardState.summary.error && (
          <div
            className="rounded-lg border border-border-default bg-surface px-4 py-3"
            role="alert"
          >
            <p className="text-sm font-medium text-text-primary">
              Dashboard summary could not be loaded.
            </p>
            <p className="mt-1 text-sm text-text-secondary">
              {dashboardState.summary.error}
            </p>
            <div className="mt-3">
              <Button
                variant="secondary"
                size="sm"
                onClick={retryDashboard}
              >
                Try again
              </Button>
            </div>
          </div>
        )}

        <section
          className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]"
          aria-label="Income, expenses, and financial progress"
        >
          <div className="min-w-0 flex flex-col gap-6">
            {dashboardState.chart.loading ||
            dashboardState.chart.error ? (
              <IncomeExpenseChart
                data={[]}
                currency="ETB"
                locale={locale}
                loading={dashboardState.chart.loading}
                error={dashboardState.chart.error}
                onRetry={retryDashboard}
                className="xl:flex-1"
              />
            ) : dashboardState.chart.data?.length > 0 ? (
              dashboardState.chart.data.map((item) => (
                <IncomeExpenseChart
                  key={item.currency}
                  data={item.data}
                  currency={item.currency}
                  locale={locale}
                  title={`${item.currency} Income vs Expenses`}
                  description={`Monthly income and expenses in ${item.currency}.`}
                  className="xl:flex-1"
                />
              ))
            ) : (
              <IncomeExpenseChart
                data={[]}
                currency="ETB"
                locale={locale}
                className="xl:flex-1"
              />
            )}
          </div>

          <div className="grid grid-cols-1 gap-6">
            <BudgetProgressWidget
              budgets={dashboardState.budgets.data || []}
              loading={dashboardState.budgets.loading}
              error={dashboardState.budgets.error}
              locale={locale}
              onViewAll={openBudgets}
              onAddBudget={openBudgets}
              onRetry={retryDashboard}
            />

            <SavingsGoalWidget
              goals={dashboardState.goals.data || []}
              loading={dashboardState.goals.loading}
              error={dashboardState.goals.error}
              locale={locale}
              onViewAll={openGoals}
              onAddGoal={openGoals}
              onRetry={retryDashboard}
            />
          </div>
        </section>

        <section
          className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]"
          aria-label="Recent activity and spending insights"
        >
          <RecentTransactions
            transactions={dashboardState.transactions.data || []}
            loading={dashboardState.transactions.loading}
            error={dashboardState.transactions.error}
            locale={locale}
            onViewAll={openTransactions}
            onAddTransaction={openTransactions}
          />

          <SpendingInsight
            categories={dashboardState.spending.data || []}
            totalExpensesCents={
              currencySummaries.length === 1
                ? currencySummaries[0].expense.total
                : 0
            }
            currency={summaryCurrency}
            locale={locale}
            loading={dashboardState.spending.loading}
            error={dashboardState.spending.error}
          />
        </section>
      </div>
    </MainLayout>
  );
}

export default Dashboard;
