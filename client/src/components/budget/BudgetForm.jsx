
import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import Button from "../common/Button";
import Input from "../common/Input";
import Select from "../common/Select";

function getDateValue(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toISOString().slice(0, 10);
}

function getInitialValues(budget, defaultCurrency) {
  return {
    name: budget?.name || "",
    categoryId: budget
      ? budget.category?._id || budget.category?.id || budget.category || ""
      : "",
    amount: budget?.amountCents
      ? (budget.amountCents / 100).toFixed(2)
      : "",
    currency: budget?.currency || defaultCurrency || "ETB",
    period: budget?.period || "MONTHLY",
    startDate: getDateValue(budget?.startDate) ||
      new Date().toISOString().slice(0, 10),
    endDate: getDateValue(budget?.endDate),
    alertPercentage: String(budget?.alertPercentage ?? 80),
  };
}

function BudgetForm({
  budget = null,
  categories = [],
  defaultCurrency = "ETB",
  onSubmit,
  onCancel,
  submitting = false,
  submitError = "",
}) {
  const isEditing = Boolean(budget);

  const [values, setValues] = useState(() =>
    getInitialValues(budget, defaultCurrency)
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(getInitialValues(budget, defaultCurrency));
    setErrors({});
  }, [budget, defaultCurrency]);

  const activeCategories = categories.filter(
    (category) => category.isActive !== false
  );

  const categoryOptions = activeCategories.map((category) => ({
    value: category._id || category.id,
    label: category.name,
  }));

  const periodOptions = [
    { value: "DAILY", label: "Daily" },
    { value: "WEEKLY", label: "Weekly" },
    { value: "MONTHLY", label: "Monthly" },
    { value: "YEARLY", label: "Yearly" },
  ];

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((current) => ({
      ...current,
      [name]: name === "currency" ? value.toUpperCase() : value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: "",
    }));
  }

  function validate() {
    const nextErrors = {};
    const amount = Number(values.amount);
    const alertPercentage = Number(values.alertPercentage);

    if (!values.name.trim()) {
      nextErrors.name = "Budget name is required.";
    } else if (values.name.trim().length > 100) {
      nextErrors.name = "Budget name cannot exceed 100 characters.";
    }

    if (!values.amount || !Number.isFinite(amount) || amount <= 0) {
      nextErrors.amount = "Enter an amount greater than zero.";
    } else if (Math.round(amount * 100) > 1_000_000_000) {
      nextErrors.amount = "The budget amount is too large.";
    }

    if (!/^[A-Z]{3}$/.test(values.currency)) {
      nextErrors.currency = "Enter a valid 3-letter currency code.";
    }

    if (!values.startDate) {
      nextErrors.startDate = "Start date is required.";
    }

    if (
      values.endDate &&
      values.startDate &&
      values.endDate < values.startDate
    ) {
      nextErrors.endDate = "End date must be on or after the start date.";
    }

    if (
      !Number.isInteger(alertPercentage) ||
      alertPercentage < 1 ||
      alertPercentage > 100
    ) {
      nextErrors.alertPercentage =
        "Alert threshold must be between 1 and 100.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) return;

    const commonData = {
      name: values.name.trim(),
      categoryId: values.categoryId || null,
      amountCents: Math.round(Number(values.amount) * 100),
      startDate: values.startDate,
      ...(values.endDate ? { endDate: values.endDate } : {}),
      alertPercentage: Number(values.alertPercentage),
    };

    const payload = isEditing
      ? commonData
      : {
          ...commonData,
          currency: values.currency,
          period: values.period,
        };

    onSubmit?.(payload);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-expense/20 bg-expense/5 p-3 text-sm text-expense-text"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{submitError}</p>
        </div>
      )}

      <Input
        label="Budget name"
        name="name"
        value={values.name}
        onChange={handleChange}
        placeholder="e.g. Monthly groceries"
        required
        error={errors.name}
      />

      <Select
        label="Expense category"
        name="categoryId"
        value={values.categoryId}
        onChange={handleChange}
        options={categoryOptions}
        placeholder="All expenses"
        hint="Leave this empty to apply the budget to all expenses."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Budget amount"
          name="amount"
          type="number"
          value={values.amount}
          onChange={handleChange}
          placeholder="0.00"
          min="0.01"
          step="0.01"
          required
          error={errors.amount}
        />

        <Input
          label="Currency"
          name="currency"
          value={values.currency}
          onChange={handleChange}
          placeholder="ETB"
          maxLength={3}
          disabled={isEditing}
          required
          error={errors.currency}
          hint={isEditing ? "Currency cannot be changed." : "Use a 3-letter code."}
        />
      </div>

      <Select
        label="Budget period"
        name="period"
        value={values.period}
        onChange={handleChange}
        options={periodOptions}
        disabled={isEditing}
        required
        hint={
          isEditing
            ? "The budget period cannot be changed."
            : "Choose how often this budget applies."
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Start date"
          name="startDate"
          type="date"
          value={values.startDate}
          onChange={handleChange}
          required
          error={errors.startDate}
        />

        <Input
          label="End date (optional)"
          name="endDate"
          type="date"
          value={values.endDate}
          onChange={handleChange}
          error={errors.endDate}
          hint="If empty, the period determines the end date."
        />
      </div>

      <Input
        label="Alert threshold (%)"
        name="alertPercentage"
        type="number"
        value={values.alertPercentage}
        onChange={handleChange}
        min="1"
        max="100"
        step="1"
        required
        error={errors.alertPercentage}
        hint="You will be alerted when spending reaches this percentage."
      />

      <div className="flex flex-col-reverse gap-3 border-t border-border-default pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </Button>

        <Button type="submit" loading={submitting}>
          {isEditing ? "Save changes" : "Create budget"}
        </Button>
      </div>
    </form>
  );
}

export default BudgetForm;
