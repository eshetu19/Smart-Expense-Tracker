
import { useEffect, useState } from "react";
import Input from "../common/Input";
import Select from "../common/Select";
import Button from "../common/Button";

const transactionTypeOptions = [
  { value: "EXPENSE", label: "Expense" },
  { value: "INCOME", label: "Income" },
];

function CategoryForm({
  category = null,
  onSubmit,
  onCancel,
  submitting = false,
  error = null,
}) {
  const [name, setName] = useState("");
  const [transactionType, setTransactionType] = useState("EXPENSE");
  const [icon, setIcon] = useState("");
  const [color, setColor] = useState("");
  const [nameError, setNameError] = useState("");

  const isEditing = Boolean(category);

  useEffect(() => {
    setName(category?.name || "");
    setTransactionType(category?.transactionType || "EXPENSE");
    setIcon(category?.icon || "");
    setColor(category?.color || "");
    setNameError("");
  }, [category]);

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setNameError("Category name is required.");
      return;
    }

    if (trimmedName.length > 50) {
      setNameError("Category name cannot exceed 50 characters.");
      return;
    }

    const payload = {
      name: trimmedName,
      icon: icon.trim() || null,
      color: color.trim() || null,
    };

    if (!isEditing) {
      payload.transactionType = transactionType;
    }

    onSubmit?.(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label="Category name"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setNameError("");
        }}
        placeholder="e.g. Groceries"
        maxLength={50}
        required
        error={nameError}
      />

      <Select
        label="Transaction type"
        value={transactionType}
        onChange={(event) => setTransactionType(event.target.value)}
        options={transactionTypeOptions}
        disabled={isEditing}
        required
        hint={
          isEditing
            ? "The transaction type cannot be changed after creation."
            : "Choose whether this category is for income or expenses."
        }
      />

      <Input
        label="Icon name"
        value={icon}
        onChange={(event) => setIcon(event.target.value)}
        placeholder="e.g. shopping-cart"
        maxLength={100}
        hint="Optional. You can leave this blank."
      />

      <Input
        label="Category color"
        value={color}
        onChange={(event) => setColor(event.target.value)}
        placeholder="e.g. #16A36A"
        maxLength={20}
        hint="Optional. Use a color value such as #16A36A."
      />

      {error && (
        <p className="text-sm text-expense" role="alert">
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 border-t border-border-default pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </Button>

        <Button type="submit" loading={submitting}>
          {isEditing ? "Save changes" : "Create category"}
        </Button>
      </div>
    </form>
  );
}

export default CategoryForm;
