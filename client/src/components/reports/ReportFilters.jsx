
import { CalendarDays, Filter, RotateCcw } from "lucide-react";
import Card from "../common/Card";
import Button from "../common/Button";

function ReportFilters({
  startDate,
  endDate,
  transactionType,
  onStartDateChange,
  onEndDateChange,
  onTransactionTypeChange,
  onApply,
  onReset,
  loading = false,
}) {
  const invalidRange =
    startDate &&
    endDate &&
    new Date(startDate) > new Date(endDate);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!invalidRange && startDate && endDate) {
      onApply?.();
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-navy-900" />
            <h2 className="text-base font-semibold text-navy-900">
              Report Filters
            </h2>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onReset}
            disabled={loading}
          >
            <RotateCcw size={15} />
            Reset
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <label
              htmlFor="report-start-date"
              className="block text-sm font-medium text-text-primary"
            >
              Start date
            </label>
            <div className="relative">
              <CalendarDays
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                id="report-start-date"
                type="date"
                value={startDate || ""}
                max={endDate || undefined}
                onChange={(event) =>
                  onStartDateChange?.(event.target.value)
                }
                required
                className="w-full rounded-default border border-border-default bg-surface py-2.5 pl-9 pr-3 text-sm text-text-primary outline-none transition focus:border-navy-900 focus:ring-2 focus:ring-navy-900/10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="report-end-date"
              className="block text-sm font-medium text-text-primary"
            >
              End date
            </label>
            <div className="relative">
              <CalendarDays
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                id="report-end-date"
                type="date"
                value={endDate || ""}
                min={startDate || undefined}
                onChange={(event) =>
                  onEndDateChange?.(event.target.value)
                }
                required
                className="w-full rounded-default border border-border-default bg-surface py-2.5 pl-9 pr-3 text-sm text-text-primary outline-none transition focus:border-navy-900 focus:ring-2 focus:ring-navy-900/10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="report-transaction-type"
              className="block text-sm font-medium text-text-primary"
            >
              Transaction type
            </label>
            <select
              id="report-transaction-type"
              value={transactionType || ""}
              onChange={(event) =>
                onTransactionTypeChange?.(event.target.value)
              }
              className="w-full rounded-default border border-border-default bg-surface px-3 py-2.5 text-sm text-text-primary outline-none transition focus:border-navy-900 focus:ring-2 focus:ring-navy-900/10"
            >
              <option value="">All transactions</option>
              <option value="INCOME">Income</option>
              <option value="EXPENSE">Expense</option>
            </select>
          </div>
        </div>

        {invalidRange && (
          <p className="text-sm text-expense" role="alert">
            End date must be on or after the start date.
          </p>
        )}

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={loading || !startDate || !endDate || invalidRange}
            loading={loading}
          >
            Apply Filters
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default ReportFilters;
