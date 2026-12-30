
import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Repeat } from "lucide-react";

import Button from "../common/Button";
import Input from "../common/Input";
import Select from "../common/Select";

function getLocalDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getInitialValues(recurring) {
  return {
    title: recurring?.title || "",
    description: recurring?.description || "",
    transactionType: recurring?.transactionType || "EXPENSE",
    amount: recurring?.amountCents
      ? (recurring.amountCents / 100).toFixed(2)
      : "",
    accountId:
      recurring?.account?._id ||
      recurring?.account?.id ||
      recurring?.account ||
      "",
    categoryId:
      recurring?.category?._id ||
      recurring?.category?.id ||
      recurring?.category ||
      "",
    frequency: recurring?.frequency || "MONTHLY",
    startDate:
      getLocalDate(recurring?.startDate) ||
      getLocalDate(new Date()),
    endDate: getLocalDate(recurring?.endDate),
  };
}

function RecurringForm({
  recurring = null,
  accounts = [],
  categories = [],
  onSubmit,
  onCancel,
  submitting = false,
  submitError = "",
}) {
  const isEditing = Boolean(recurring?._id);

  const [values, setValues] = useState(() =>
    getInitialValues(recurring)
  );

  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(getInitialValues(recurring));
    setErrors({});
  }, [recurring]);

  const activeAccounts = useMemo(
    () => accounts.filter((account) => account.isActive !== false),
    [accounts]
  );

  const compatibleCategories = useMemo(
    () =>
      categories.filter(
        (category) =>
          category.isActive !== false &&
          (!category.transactionType ||
            category.transactionType === values.transactionType)
      ),
    [categories, values.transactionType]
  );

  const accountOptions = activeAccounts.map((account) => ({
    value: account._id || account.id,
    label: `${account.name} (${account.currency || "ETB"})`,
  }));

  const categoryOptions = compatibleCategories.map((category) => ({
    value: category._id || category.id,
    label: category.name,
  }));

  const transactionTypeOptions = [
    { value: "EXPENSE", label: "Expense" },
    { value: "INCOME", label: "Income" },
  ];

  const frequencyOptions = [
    { value: "DAILY", label: "Daily" },
    { value: "WEEKLY", label: "Weekly" },
    { value: "MONTHLY", label: "Monthly" },
    { value: "YEARLY", label: "Yearly" },
  ];

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((current) => ({
      ...current,
      [name]: value,
      ...(name === "transactionType" ? { categoryId: "" } : {}),
    }));

    setErrors((current) => ({
      ...current,
      [name]: "",
      ...(name === "transactionType" ? { categoryId: "" } : {}),
    }));
  }

  function validate() {
    const nextErrors = {};

    const amount = Number(values.amount);
    const amountIsValid =
      values.amount.trim() !== "" &&
      Number.isFinite(amount) &&
      amount > 0 &&
      /^\d+(\.\d{1,2})?$/.test(values.amount.trim());

    if (!values.title.trim()) {
      nextErrors.title = "Transaction title is required.";
    } else if (values.title.trim().length > 150) {
      nextErrors.title = "Title cannot exceed 150 characters.";
    }

    if (values.description.trim().length > 2000) {
      nextErrors.description =
        "Description cannot exceed 2000 characters.";
    }

    if (!["INCOME", "EXPENSE"].includes(values.transactionType)) {
      nextErrors.transactionType = "Select a valid transaction type.";
    }

    if (!amountIsValid) {
      nextErrors.amount =
        "Enter a valid amount greater than zero with up to two decimal places.";
    } else if (
      !Number.isSafeInteger(Math.round(amount * 100)) ||
      Math.round(amount * 100) > 1_000_000_000
    ) {
      nextErrors.amount = "The transaction amount is too large.";
    }

    if (!values.accountId) {
      nextErrors.accountId = "Select an account.";
    } else if (
      !activeAccounts.some(
        (account) =>
          (account._id || account.id) === values.accountId
      )
    ) {
      nextErrors.accountId = "Select an active account.";
    }

    if (
      values.categoryId &&
      !compatibleCategories.some(
        (category) =>
          (category._id || category.id) === values.categoryId
      )
    ) {
      nextErrors.categoryId =
        "Select a category compatible with the transaction type.";
    }

    if (!values.frequency) {
      nextErrors.frequency = "Select a frequency.";
    }

    if (!values.startDate) {
      nextErrors.startDate = "Start date is required.";
    } else if (
      Number.isNaN(
        new Date(`${values.startDate}T00:00:00`).getTime()
      )
    ) {
      nextErrors.startDate = "Enter a valid start date.";
    }

    if (
      values.endDate &&
      values.startDate &&
      values.endDate < values.startDate
    ) {
      nextErrors.endDate =
        "End date must be on or after the start date.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (submitting || !validate()) return;

    const payload = {
      title: values.title.trim(),
      description: values.description.trim() || null,
      transactionType: values.transactionType,
      amountCents: Math.round(Number(values.amount) * 100),
      accountId: values.accountId,
      categoryId: values.categoryId || null,
      frequency: values.frequency,
      ...(isEditing
        ? {}
        : { startDate: values.startDate }),
      endDate: values.endDate || null,
    };

    onSubmit?.(payload);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
      noValidate
    >
      <div className="flex items-start gap-3 rounded-lg border border-border-default bg-canvas p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-navy-900">
          <Repeat size={20} aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-text-primary">
            {isEditing
              ? "Update recurring transaction"
              : "Create recurring transaction"}
          </h3>

          <p className="mt-1 text-xs leading-5 text-text-secondary">
            {isEditing
              ? "Update the details of your recurring schedule."
              : "Set up an income or expense that repeats automatically."}
          </p>
        </div>
      </div>

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-expense/20 bg-expense/5 p-3 text-sm text-expense-text"
        >
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <p>{submitError}</p>
        </div>
      )}

      <Input
        label="Transaction title"
        name="title"
        value={values.title}
        onChange={handleChange}
        placeholder="e.g. Monthly rent"
        required
        maxLength={150}
        error={errors.title}
      />

      <Input
        label="Description (optional)"
        name="description"
        value={values.description}
        onChange={handleChange}
        placeholder="Add details about this recurring transaction"
        maxLength={2000}
        error={errors.description}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Transaction type"
          name="transactionType"
          value={values.transactionType}
          onChange={handleChange}
          options={transactionTypeOptions}
          required
          error={errors.transactionType}
          disabled={isEditing}
          hint={
            isEditing
              ? "Transaction type cannot be changed."
              : "Choose income or expense."
          }
        />

        <Select
          label="Frequency"
          name="frequency"
          value={values.frequency}
          onChange={handleChange}
          options={frequencyOptions}
          required
          error={errors.frequency}
        />
      </div>

      <Input
        label="Amount"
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

      <Select
        label="Account"
        name="accountId"
        value={values.accountId}
        onChange={handleChange}
        options={accountOptions}
        placeholder={
          activeAccounts.length
            ? "Choose an account"
            : "No active accounts available"
        }
        required
        error={errors.accountId}
        hint="Choose the account used for this recurring transaction."
      />

      <Select
        label="Category (optional)"
        name="categoryId"
        value={values.categoryId}
        onChange={handleChange}
        options={categoryOptions}
        placeholder="Uncategorized"
        error={errors.categoryId}
        hint="Only categories compatible with the transaction type are shown."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Start date"
          name="startDate"
          type="date"
          value={values.startDate}
          onChange={handleChange}
          required
          disabled={isEditing}
          error={errors.startDate}
          hint={
            isEditing
              ? "The original start date cannot be changed."
              : "The first scheduled date."
          }
        />

        <Input
          label="End date (optional)"
          name="endDate"
          type="date"
          value={values.endDate}
          onChange={handleChange}
          error={errors.endDate}
          hint="Leave empty to repeat without an end date."
        />
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-border-default pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          loading={submitting}
          disabled={activeAccounts.length === 0}
        >
          {isEditing
            ? "Save changes"
            : "Create recurring transaction"}
        </Button>
      </div>
    </form>
  );
}

export default RecurringForm;
