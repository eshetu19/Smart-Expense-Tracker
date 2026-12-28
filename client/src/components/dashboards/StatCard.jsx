
import {
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import Card from "../common/Card";

const accentStyles = {
  navy: "bg-surface-secondary text-navy-900",
  income: "bg-income-subtle text-income",
  expense: "bg-expense-subtle text-expense",
};

const trendStyles = {
  positive: "text-income",
  negative: "text-expense",
  neutral: "text-text-secondary",
};

const trendIcons = {
  up: TrendingUp,
  down: TrendingDown,
  neutral: Minus,
};

function formatCurrency(amount, currency, locale) {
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
}

function StatCard({
  title,
  amount,
  currency,
  locale = "en-US",
  icon: Icon,
  accent = "navy",
  trend,
  showBalance = true,
  className = "",
}) {
  const formattedAmount = formatCurrency(amount, currency, locale);

  const accentClass = accentStyles[accent] || accentStyles.navy;

  const TrendIcon = trend
    ? trendIcons[trend.direction] || Minus
    : null;

  const trendClass =
    trendStyles[trend?.tone] || trendStyles.neutral;

  return (
    <Card className={className}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-text-secondary">
            {title}
          </p>

          <p className="mt-3 break-words text-2xl font-bold tabular-nums tracking-tight text-navy-900 sm:text-3xl">
            {showBalance ? formattedAmount : "••••••"}
          </p>
        </div>

        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-default ${accentClass}`}
            aria-hidden="true"
          >
            <Icon size={21} strokeWidth={1.8} />
          </div>
        )}
      </div>

      {trend && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 text-sm font-medium ${trendClass}`}
          >
            <TrendIcon size={16} aria-hidden="true" />
            {showBalance ? trend.value : "••••"}
          </span>

          <span className="text-xs text-text-secondary">
            {trend.label || "vs previous period"}
          </span>
        </div>
      )}
    </Card>
  );
}

export default StatCard;
