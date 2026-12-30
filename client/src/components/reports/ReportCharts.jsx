
import { useMemo } from "react";
import { ArrowDownRight, ArrowUpRight, Wallet } from "lucide-react";
import Card from "../common/Card";
import IncomeExpenseChart from "../dashboards/IncomeExpenseChart";

const formatCurrency = (amountCents, currency, locale) => {
  if (!Number.isFinite(amountCents) || !currency) {
    return "—";
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amountCents / 100);
  } catch {
    return "—";
  }
};

const getMonthLabel = (year, month, locale) => {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    year: "2-digit",
  }).format(new Date(year, month - 1, 1));
};

function ReportCharts({
  monthlySummary,
  categoryBreakdown,
  cashFlow,
  currency = "ETB",
  locale = "en-US",
  loading = false,
  error = null,
}) {
  const monthlyData = useMemo(() => {
    const items = Array.isArray(monthlySummary?.items)
      ? monthlySummary.items
      : [];

    const grouped = new Map();

    items.forEach((item) => {
      const year = item?._id?.year;
      const month = item?._id?.month;
      const itemCurrency = item?._id?.currency;
      const type = item?._id?.type;

      if (
        !Number.isInteger(year) ||
        !Number.isInteger(month) ||
        !itemCurrency ||
        itemCurrency !== currency ||
        !["INCOME", "EXPENSE"].includes(type) ||
        !Number.isSafeInteger(item.total) ||
        item.total < 0
      ) {
        return;
      }

      const key = `${year}-${month}`;

      if (!grouped.has(key)) {
        grouped.set(key, {
          year,
          month,
          label: getMonthLabel(year, month, locale),
          incomeCents: 0,
          expenseCents: 0,
        });
      }

      const entry = grouped.get(key);

      if (type === "INCOME") {
        entry.incomeCents = item.total;
      } else {
        entry.expenseCents = item.total;
      }
    });

    return Array.from(grouped.values())
      .sort((a, b) => a.year - b.year || a.month - b.month)
      .map(({ label, incomeCents, expenseCents }) => ({
        label,
        incomeCents,
        expenseCents,
      }));
  }, [monthlySummary, currency, locale]);

  const categoryItems = useMemo(() => {
    const items = Array.isArray(categoryBreakdown?.items)
      ? categoryBreakdown.items
      : [];

    return items
      .filter(
        (item) =>
          item.currency === currency &&
          Number.isSafeInteger(item.total) &&
          item.total >= 0
      )
      .map((item) => ({
        name: item.category?.name || "Uncategorized",
        color: item.category?.color || "#64748B",
        total: item.total,
        count: Number.isSafeInteger(item.count) ? item.count : 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [categoryBreakdown, currency]);

  const categoryTotal = categoryItems.reduce(
    (total, item) => total + item.total,
    0
  );

  const cashFlowItem = Array.isArray(cashFlow?.currencies)
    ? cashFlow.currencies.find((item) => item.currency === currency)
    : null;

  const hasCashFlow = cashFlowItem &&
    Number.isSafeInteger(cashFlowItem.moneyIn) &&
    Number.isSafeInteger(cashFlowItem.moneyOut) &&
    Number.isSafeInteger(cashFlowItem.netCents);

  return (
    <section className="space-y-5" aria-label="Report charts and analysis">
      <IncomeExpenseChart
        data={monthlyData}
        currency={currency}
        locale={locale}
        loading={loading}
        error={error}
        title="Monthly Income vs Expenses"
        description="Compare your income and expenses across recent months."
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              Category Breakdown
            </h2>
            <p className="mt-1 text-xs text-text-secondary">
              Spending distribution by category for {currency}.
            </p>
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-text-secondary">
              Loading category data...
            </div>
          ) : error ? (
            <div className="py-10 text-center text-sm text-expense">
              Unable to load category data.
            </div>
          ) : categoryItems.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-text-primary">
                No category data available
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                Category totals will appear here when transactions are available.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              {categoryItems.map((item, index) => {
                const percentage =
                  categoryTotal > 0
                    ? (item.total / categoryTotal) * 100
                    : 0;

                return (
                  <div key={`${item.name}-${index}`} className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-text-primary">
                          {item.name}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {item.count} transactions
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold tabular-nums text-text-primary">
                          {formatCurrency(item.total, currency, locale)}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {percentage.toFixed(1)}%
                        </p>
                      </div>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-surface-secondary">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card>
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              Cash Flow Summary
            </h2>
            <p className="mt-1 text-xs text-text-secondary">
              Money entering and leaving your accounts.
            </p>
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-text-secondary">
              Loading cash flow...
            </div>
          ) : error ? (
            <div className="py-10 text-center text-sm text-expense">
              Unable to load cash flow data.
            </div>
          ) : !hasCashFlow ? (
            <div className="py-10 text-center">
              <Wallet
                size={28}
                className="mx-auto text-text-secondary"
              />
              <p className="mt-3 text-sm font-medium text-text-primary">
                No cash flow data available
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                Cash flow figures will appear here when transactions are available.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              <div className="flex items-center justify-between gap-3 rounded-lg bg-surface-secondary p-4">
                <div className="flex items-center gap-3">
                  <ArrowUpRight
                    size={20}
                    className="text-income"
                  />
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      Money In
                    </p>
                    <p className="text-xs text-text-secondary">
                      {cashFlowItem.transactionCount} transactions
                    </p>
                  </div>
                </div>

                <p className="text-sm font-semibold tabular-nums text-income">
                  {formatCurrency(cashFlowItem.moneyIn, currency, locale)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-lg bg-surface-secondary p-4">
                <div className="flex items-center gap-3">
                  <ArrowDownRight
                    size={20}
                    className="text-expense"
                  />
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      Money Out
                    </p>
                    <p className="text-xs text-text-secondary">
                      Total outgoing transactions
                    </p>
                  </div>
                </div>

                <p className="text-sm font-semibold tabular-nums text-expense">
                  {formatCurrency(cashFlowItem.moneyOut, currency, locale)}
                </p>
              </div>

              <div className="border-t border-border-default pt-4">
                <p className="text-sm text-text-secondary">
                  Net Cash Flow
                </p>
                <p
                  className={`mt-1 text-2xl font-bold tabular-nums ${
                    cashFlowItem.isPositive
                      ? "text-income"
                      : "text-expense"
                  }`}
                >
                  {formatCurrency(cashFlowItem.netCents, currency, locale)}
                </p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </section>
  );
}

export default ReportCharts;
