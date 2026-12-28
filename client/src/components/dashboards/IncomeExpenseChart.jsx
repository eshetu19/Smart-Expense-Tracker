
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Card from "../common/Card";
import Button from "../common/Button";
import EmptyState from "../common/EmptyState";
import Loader from "../common/Loader";

const INCOME_COLOR = "#16A36A";
const EXPENSE_COLOR = "#E45B64";

const formatCurrency = (amount, currency, locale) => {
  if (!Number.isFinite(amount) || !currency) {
    return "—";
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return "—";
  }
};

const formatCompactCurrency = (amount, currency, locale) => {
  if (!Number.isFinite(amount) || !currency) {
    return "";
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(amount);
  } catch {
    return "";
  }
};

const isValidDataPoint = (item) => {
  return (
    item &&
    typeof item.label === "string" &&
    item.label.trim().length > 0 &&
    Number.isSafeInteger(item.incomeCents) &&
    item.incomeCents >= 0 &&
    Number.isSafeInteger(item.expenseCents) &&
    item.expenseCents >= 0
  );
};

const prepareChartData = (data) => {
  if (!Array.isArray(data)) {
    return {
      validData: [],
      invalidCount: 0,
    };
  }

  const validData = data.filter(isValidDataPoint);

  return {
    validData: validData.map((item) => ({
      label: item.label,
      income: item.incomeCents / 100,
      expense: item.expenseCents / 100,
    })),
    invalidCount: data.length - validData.length,
  };
};

function CustomTooltip({ active, payload, label, currency, locale }) {
  if (!active || !payload?.length) {
    return null;
  }

  const income = payload.find((item) => item.dataKey === "income");
  const expense = payload.find((item) => item.dataKey === "expense");

  return (
    <div className="min-w-44 rounded-lg border border-border-default bg-surface p-3 shadow-lg">
      <p className="mb-3 text-xs font-semibold text-text-primary">
        {label}
      </p>

      {income && (
        <div className="flex items-center justify-between gap-4 text-xs">
          <span className="flex items-center gap-2 text-text-secondary">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: INCOME_COLOR }}
            />
            Income
          </span>
          <span className="font-semibold tabular-nums text-text-primary">
            {formatCurrency(income.value, currency, locale)}
          </span>
        </div>
      )}

      {expense && (
        <div className="mt-2 flex items-center justify-between gap-4 text-xs">
          <span className="flex items-center gap-2 text-text-secondary">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: EXPENSE_COLOR }}
            />
            Expenses
          </span>
          <span className="font-semibold tabular-nums text-text-primary">
            {formatCurrency(expense.value, currency, locale)}
          </span>
        </div>
      )}
    </div>
  );
}

function ChartLegend() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <div className="flex items-center gap-2 text-xs text-text-secondary">
        <span
          className="h-2.5 w-2.5 rounded-sm"
          style={{ backgroundColor: INCOME_COLOR }}
        />
        Income
      </div>

      <div className="flex items-center gap-2 text-xs text-text-secondary">
        <span
          className="h-2.5 w-2.5 rounded-sm"
          style={{ backgroundColor: EXPENSE_COLOR }}
        />
        Expenses
      </div>
    </div>
  );
}

function IncomeExpenseChart({
  data = [],
  currency = "ETB",
  locale = "en-US",
  loading = false,
  error = null,
  title = "Income vs Expenses",
  description = "Compare your income and expenses over time.",
  onRetry,
  className = "",
}) {
  const { validData, invalidCount } = prepareChartData(data);

  const hasValidCurrency = validData.every(
    (item) =>
      formatCurrency(item.income, currency, locale) !== "—" &&
      formatCurrency(item.expense, currency, locale) !== "—"
  );

  const chartCanRender = validData.length > 0 && hasValidCurrency;

  return (
    <Card className={`min-w-0 ${className} xl:flex xl:flex-col`}>
      <div>
        <h2 className="text-base font-semibold text-text-primary">
          {title}
        </h2>
        <p className="mt-1 text-xs text-text-secondary">
          {description}
        </p>
      </div>

      <div className="mt-6 xl:flex-1">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center xl:h-full">
            <Loader size="md" label="Loading income and expense data..." />
          </div>
        ) : error ? (
          <div className="flex h-full flex-col items-center justify-center rounded-lg border border-border-default p-5 text-center">
            <p className="text-sm font-medium text-text-primary">
              Unable to load chart data
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              {typeof error === "string"
                ? error
                : "Something went wrong while loading the chart."}
            </p>

            {typeof onRetry === "function" && (
              <div className="mt-4">
                <Button variant="secondary" size="sm" onClick={onRetry}>
                  Try again
                </Button>
              </div>
            )}
          </div>
        ) : !chartCanRender ? (
          <EmptyState
            title="No chart data available"
            description={
              validData.length > 0
                ? "The chart currency is invalid. Check the currency setting."
                : "Income and expense data will appear here when available."
            }
            className="xl:h-full"
          />
        ) : (
          <>
            <div className="h-64 w-full sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={validData}
                  margin={{
                    top: 8,
                    right: 8,
                    left: 8,
                    bottom: 4,
                  }}
                  barGap={5}
                  barCategoryGap="22%"
                  accessibilityLayer
                >
                  <CartesianGrid
                    stroke="#E9EDF2"
                    strokeDasharray="4 4"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#64748B", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={10}
                    minTickGap={16}
                  />

                  <YAxis
                    tickFormatter={(value) =>
                      formatCompactCurrency(value, currency, locale)
                    }
                    tick={{ fill: "#64748B", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={8}
                    width={68}
                    domain={[0, "auto"]}
                  />

                  <Tooltip
                    content={
                      <CustomTooltip
                        currency={currency}
                        locale={locale}
                      />
                    }
                    cursor={{ fill: "#F7F9FC" }}
                  />

                  <Legend content={<ChartLegend />} />

                  <Bar
                    dataKey="income"
                    name="Income"
                    fill={INCOME_COLOR}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />

                  <Bar
                    dataKey="expense"
                    name="Expenses"
                    fill={EXPENSE_COLOR}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {invalidCount > 0 && (
              <p className="mt-3 text-xs text-warning">
                {invalidCount} invalid data{" "}
                {invalidCount === 1 ? "entry was" : "entries were"} excluded
                from this chart.
              </p>
            )}
          </>
        )}
      </div>
    </Card>
  );
}

export default IncomeExpenseChart;
