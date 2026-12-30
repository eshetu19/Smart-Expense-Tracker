
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Target,
  RefreshCw,
} from "lucide-react";

import Card from "../common/Card";
import Button from "../common/Button";
import StatCard from "../dashboards/StatCard";
import Loader from "../common/Loader";

function ReportOverview({
  summary,
  loading = false,
  error = null,
  onRetry,
  showBalances = true,
  locale = "en-US",
}) {
  const currencies = Array.isArray(summary?.currencies)
    ? summary.currencies.filter(
        (item) =>
          typeof item.currency === "string" &&
          item.currency.trim() &&
          Number.isSafeInteger(item.income?.total) &&
          Number.isSafeInteger(item.expense?.total) &&
          Number.isSafeInteger(item.netCents)
      )
    : [];

  if (loading) {
    return (
      <Card>
        <div className="flex min-h-48 items-center justify-center">
          <Loader size="md" label="Loading financial overview..." />
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
          <p className="text-sm font-semibold text-text-primary">
            Financial overview could not be loaded.
          </p>
          <p className="text-sm text-text-secondary">
            {typeof error === "string"
              ? error
              : "Something went wrong while loading the report."}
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
      </Card>
    );
  }

  return (
    <section className="space-y-5" aria-label="Financial report overview">
      <div>
        <h2 className="text-lg font-semibold text-navy-900">
          Financial Overview
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Your financial performance for the current month.
        </p>
      </div>

      {currencies.length > 0 ? (
        currencies.map((item) => (
          <section
            key={item.currency}
            className="space-y-3"
            aria-label={`${item.currency} financial overview`}
          >
            <h3 className="text-sm font-semibold text-text-secondary">
              {item.currency}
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
        ))
      ) : (
        <Card>
          <div className="py-6 text-center">
            <Wallet
              size={28}
              className="mx-auto text-text-secondary"
            />
            <p className="mt-3 text-sm font-semibold text-text-primary">
              No financial activity available
            </p>
            <p className="mt-1 text-sm text-text-secondary">
              Your income and expense summaries will appear here after
              completed transactions are recorded.
            </p>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-secondary text-navy-900">
              <PiggyBank size={21} />
            </div>
            <div>
              <p className="text-sm text-text-secondary">
                Active Budgets
              </p>
              <p className="mt-1 text-xl font-bold tabular-nums text-navy-900">
                {Number.isSafeInteger(summary?.activeBudgetsCount)
                  ? summary.activeBudgetsCount
                  : "—"}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-secondary text-navy-900">
              <Target size={21} />
            </div>
            <div>
              <p className="text-sm text-text-secondary">
                Active Savings Goals
              </p>
              <p className="mt-1 text-xl font-bold tabular-nums text-navy-900">
                {Number.isSafeInteger(summary?.activeGoalsCount)
                  ? summary.activeGoalsCount
                  : "—"}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}

export default ReportOverview;
