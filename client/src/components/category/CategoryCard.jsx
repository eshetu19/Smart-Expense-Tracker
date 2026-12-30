import {
  CircleDollarSign,
  Pencil,
  Power,
  Trash2,
} from "lucide-react";

function CategoryCard({
  category,
  onEdit,
  onDeactivate,
  onDelete,
}) {
  const isSystem = category.isSystem;
  const isIncome = category.transactionType === "INCOME";

  const accentColor = category.color || "#64748b";

  return (
    <article className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-border-default bg-surface p-4">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="flex size-11 shrink-0 items-center justify-center rounded-lg"
          style={{
            backgroundColor: `${accentColor}18`,
            color: accentColor,
          }}
        >
          <CircleDollarSign size={21} strokeWidth={1.8} />
        </div>

        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-text-primary">
            {category.name}
          </h3>

          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span
              className={`text-xs font-medium ${
                isIncome
                  ? "text-income-text"
                  : "text-expense-text"
              }`}
            >
              {isIncome ? "Income" : "Expense"}
            </span>

            {isSystem && (
              <span className="rounded-full bg-surface-secondary px-2 py-0.5 text-[10px] font-medium text-text-secondary">
                System
              </span>
            )}
          </div>
        </div>
      </div>

      {!isSystem && (
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit?.(category)}
            aria-label={`Edit ${category.name}`}
            title="Edit category"
            className="rounded-md p-2 text-text-secondary transition-colors hover:bg-surface-secondary hover:text-navy-900"
          >
            <Pencil size={17} />
          </button>

          <button
            type="button"
            onClick={() => onDeactivate?.(category)}
            aria-label={`Deactivate ${category.name}`}
            title="Deactivate category"
            className="rounded-md p-2 text-text-secondary transition-colors hover:bg-warning-subtle hover:text-warning-text"
          >
            <Power size={17} />
          </button>

          <button
            type="button"
            onClick={() => onDelete?.(category)}
            aria-label={`Delete ${category.name}`}
            title="Delete category"
            className="rounded-md p-2 text-text-secondary transition-colors hover:bg-expense-subtle hover:text-expense-text"
          >
            <Trash2 size={17} />
          </button>
        </div>
      )}
    </article>
  );
}

export default CategoryCard;