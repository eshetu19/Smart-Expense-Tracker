
import CategoryCard from "./CategoryCard";

function CategoryList({
  categories = [],
  onEdit,
  onDeactivate,
  onDelete,
}) {
  const expenseCategories = categories.filter(
    (category) => category.transactionType === "EXPENSE"
  );

  const incomeCategories = categories.filter(
    (category) => category.transactionType === "INCOME"
  );

  const renderSection = (title, items) => (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-text-primary">
          {title}
        </h2>

        <span className="text-xs font-medium text-text-secondary">
          {items.length} {items.length === 1 ? "category" : "categories"}
        </span>
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {items.map((category) => (
            <CategoryCard
              key={category._id}
              category={category}
              onEdit={onEdit}
              onDeactivate={onDeactivate}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border-default px-4 py-6 text-center text-sm text-text-secondary">
          No {title.toLowerCase()} categories found.
        </p>
      )}
    </section>
  );

  if (categories.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border-default px-4 py-10 text-center">
        <p className="text-sm font-medium text-text-primary">
          No categories available
        </p>
        <p className="mt-1 text-sm text-text-secondary">
          Create a custom category to organize your transactions.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {renderSection("Expense", expenseCategories)}
      {renderSection("Income", incomeCategories)}
    </div>
  );
}

export default CategoryList;
