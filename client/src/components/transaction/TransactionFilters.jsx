
import { useState } from "react";
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
} from "lucide-react";

import Input from "../common/Input";
import Select from "../common/Select";
import Button from "../common/Button";

const transactionTypeOptions = [
  { value: "INCOME", label: "Income" },
  { value: "EXPENSE", label: "Expense" },
];

const statusOptions = [
  { value: "COMPLETED", label: "Completed" },
  { value: "PENDING", label: "Pending" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const sortOptions = [
  { value: "transactionDate", label: "Transaction date" },
  { value: "amountCents", label: "Amount" },
  { value: "createdAt", label: "Date created" },
  { value: "title", label: "Title" },
];

const sortOrderOptions = [
  { value: "desc", label: "Newest first" },
  { value: "asc", label: "Oldest first" },
];

const getAccountOptions = (accounts) =>
  accounts
    .filter((account) => account?._id && account.isActive !== false)
    .map((account) => ({
      value: account._id,
      label: account.name,
    }));

const getCategoryOptions = (categories) =>
  categories
    .filter((category) => category?._id && category.isActive !== false)
    .map((category) => ({
      value: category._id,
      label: category.name,
    }));

function TransactionFilters({
  filters,
  onFilterChange,
  accounts = [],
  categories = [],
  onClear,
  loading = false,
}) {
  const [showFilters, setShowFilters] = useState(false);

  const accountOptions = getAccountOptions(accounts);
  const categoryOptions = getCategoryOptions(categories);

  const activeFilterCount = [
    filters.transactionType,
    filters.status,
    filters.accountId,
    filters.categoryId,
    filters.startDate,
    filters.endDate,
    filters.minAmount !== "" && filters.minAmount !== undefined,
    filters.maxAmount !== "" && filters.maxAmount !== undefined,
  ].filter(Boolean).length;

  function updateFilter(name, value) {
    onFilterChange({
      ...filters,
      [name]: value,
    });
  }

  function handleClear() {
    onClear?.();
  }

  return (
    <section className="w-full space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
          />

          <Input
            aria-label="Search transactions"
            placeholder="Search title or merchant..."
            value={filters.search ?? ""}
            onChange={(event) =>
              updateFilter("search", event.target.value)
            }
            disabled={loading}
            className="pl-10"
          />
        </div>

        <Button
          variant="secondary"
          onClick={() => setShowFilters((previous) => !previous)}
          aria-expanded={showFilters}
          className="shrink-0"
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          Filters

          {activeFilterCount > 0 && (
            <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-navy-900 px-1 text-xs text-white">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </div>

      {showFilters && (
        <div className="rounded-lg border border-border-default bg-surface p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-text-primary">
              Filter transactions
            </h3>

            <button
              type="button"
              onClick={() => setShowFilters(false)}
              aria-label="Close filters"
              className="rounded-default p-1.5 text-text-secondary transition-colors hover:bg-canvas hover:text-text-primary"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Select
              label="Transaction type"
              value={filters.transactionType ?? ""}
              onChange={(event) =>
                updateFilter("transactionType", event.target.value)
              }
              options={transactionTypeOptions}
              placeholder="All types"
              disabled={loading}
            />

            <Select
              label="Status"
              value={filters.status ?? ""}
              onChange={(event) =>
                updateFilter("status", event.target.value)
              }
              options={statusOptions}
              placeholder="All statuses"
              disabled={loading}
            />

            <Select
              label="Account"
              value={filters.accountId ?? ""}
              onChange={(event) =>
                updateFilter("accountId", event.target.value)
              }
              options={accountOptions}
              placeholder="All accounts"
              disabled={loading}
            />

            <Select
              label="Category"
              value={filters.categoryId ?? ""}
              onChange={(event) =>
                updateFilter("categoryId", event.target.value)
              }
              options={categoryOptions}
              placeholder="All categories"
              disabled={loading}
            />

            <Input
              label="Start date"
              type="date"
              value={filters.startDate ?? ""}
              onChange={(event) =>
                updateFilter("startDate", event.target.value)
              }
              disabled={loading}
              max={filters.endDate || undefined}
            />

            <Input
              label="End date"
              type="date"
              value={filters.endDate ?? ""}
              onChange={(event) =>
                updateFilter("endDate", event.target.value)
              }
              disabled={loading}
              min={filters.startDate || undefined}
            />

            <Input
              label="Minimum amount"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={filters.minAmount ?? ""}
              onChange={(event) =>
                updateFilter("minAmount", event.target.value)
              }
              disabled={loading}
            />

            <Input
              label="Maximum amount"
              type="number"
              min="0"
              step="0.01"
              placeholder="No maximum"
              value={filters.maxAmount ?? ""}
              onChange={(event) =>
                updateFilter("maxAmount", event.target.value)
              }
              disabled={loading}
            />

            <Select
              label="Sort by"
              value={filters.sortBy || "transactionDate"}
              onChange={(event) =>
                updateFilter("sortBy", event.target.value)
              }
              options={sortOptions}
              disabled={loading}
            />

            <Select
              label="Sort order"
              value={filters.sortOrder || "desc"}
              onChange={(event) =>
                updateFilter("sortOrder", event.target.value)
              }
              options={sortOrderOptions}
              disabled={loading}
            />
          </div>

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              onClick={handleClear}
              disabled={loading || activeFilterCount === 0}
            >
              <RotateCcw size={15} aria-hidden="true" />
              Clear filters
            </Button>

            <Button
              onClick={() => setShowFilters(false)}
              disabled={loading}
            >
              Apply filters
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

export default TransactionFilters;
