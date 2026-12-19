
import { ChartNoAxesCombined } from "lucide-react";
import Card from "../common/Card";
import EmptyState from "../common/EmptyState";
import Loader from "../common/Loader";

const formatCurrency = (amountCents, currency, locale) => {
  if (
    !Number.isSafeInteger(amountCents) ||
    amountCents < 0 ||
    !currency
  ) {
    return null;
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amountCents / 100);
  } catch {
    return null;
  }
};

const formatPercentage = (value, locale) => {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);
};

const prepareCategories = (categories, totalExpensesCents) => {
  if (
    !Array.isArray(categories) ||
    !Number.isSafeInteger(totalExpensesCents) ||
    totalExpensesCents <= 0
  ) {
    return [];
  }

  return categories
    .filter(
      (category) =>
        category &&
        typeof category.name === "string" &&
        category.name.trim().length > 0 &&
        Number.isSafeInteger(category.amountCents) &&
        category.amountCents >= 0 &&
        category.amountCents <= totalExpensesCents
    )
    .sort((a, b) => b.amountCents - a.amountCents);
};

function SpendingInsight({
  categories = [],
  totalExpensesCents = 0,
  currency = "ETB",
  locale = "en-US",
  loading = false,
  error = null,
  className = "",
}) {
  const rankedCategories = prepareCategories(
    categories,
    totalExpensesCents
  );

  const topCategory = rankedCategories[0] ?? null;
  const otherCategories = rankedCategories.slice(1, 4);

  const topCategoryAmount = topCategory
    ? formatCurrency(topCategory.amountCents, currency, locale)
    : null;

  const topCategoryPercentage =
    topCategory && totalExpensesCents > 0
      ? (topCategory.amountCents / totalExpensesCents) * 100
      : 0;

  const hasValidCurrency =
    !topCategory ||
    rankedCategories.every(
      (category) =>
        formatCurrency(category.amountCents, currency, locale) !== null
    );

  const canDisplayInsight =
    topCategory &&
    topCategoryAmount &&
    hasValidCurrency;

  return (
    <Card className={className}>
      <div className="flex items-center gap-2">
        <ChartNoAxesCombined
          size={18}
          className="text-navy-900"
        />
        <h2 className="text-base font-semibold text-text-primary">
          Spending Insight
        </h2>
      </div>

      <div className="mt-4">
        {loading ? (
          <div className="flex min-h-36 items-center justify-center">
            <Loader size="md" label="Loading spending insights..." />
          </div>
        ) : error ? (
          <div className="rounded-lg border border-border-default p-4">
            <p className="text-sm font-medium text-text-primary">
              Unable to load spending insights
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              {typeof error === "string"
                ? error
                : "Something went wrong while loading expense categories."}
            </p>
          </div>
        ) : !canDisplayInsight ? (
          <EmptyState
            title="No spending insights available"
            description="Expense category information will appear here when available."
          />
        ) : (
          <>
            <div className="rounded-lg border border-border-default bg-canvas p-3">
              <p className="text-xs text-text-secondary">
                Top Expense Category
              </p>

              <div className="mt-1 flex items-start justify-between gap-3">
                <h3 className="min-w-0 text-sm font-semibold text-text-primary">
                  {topCategory.name}
                </h3>

                <p className="shrink-0 text-sm font-semibold tabular-nums text-expense-dark">
                  {topCategoryAmount}
                </p>
              </div>

              <p className="mt-1 text-xs text-text-secondary">
                {formatPercentage(topCategoryPercentage, locale)}% of total
                expenses
              </p>
            </div>

            {otherCategories.length > 0 && (
              <div className="mt-3 space-y-3">
                {otherCategories.map((category, index) => (
                  <div
                    key={category.id ?? `${category.name}-${index}`}
                    className="flex items-center justify-between gap-3"
                  >
                    <p className="min-w-0 truncate text-sm text-text-secondary">
                      {category.name}
                    </p>

                    <p className="shrink-0 text-sm font-medium tabular-nums text-text-primary">
                      {formatCurrency(
                        category.amountCents,
                        currency,
                        locale
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  );
}

export default SpendingInsight;
