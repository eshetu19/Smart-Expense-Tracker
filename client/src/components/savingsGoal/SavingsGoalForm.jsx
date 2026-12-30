
import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Target } from "lucide-react";

import Button from "../common/Button";
import Input from "../common/Input";
import Select from "../common/Select";

function getDateValue(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getInitialValues(goal) {
  return {
    name: goal?.name || "",
    description: goal?.description || "",
    accountId:
      goal?.account?._id ||
      goal?.account?.id ||
      goal?.account ||
      "",
    targetAmount: goal?.targetAmountCents
      ? (goal.targetAmountCents / 100).toFixed(2)
      : "",
    targetDate: getDateValue(goal?.targetDate),
    priority: goal?.priority || "MEDIUM",
  };
}

function SavingsGoalForm({
  goal = null,
  accounts = [],
  onSubmit,
  onCancel,
  submitting = false,
  submitError = "",
}) {
  const isEditing = Boolean(goal?._id);

  const [values, setValues] = useState(() =>
    getInitialValues(goal)
  );

  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(getInitialValues(goal));
    setErrors({});
  }, [goal]);

  const activeAccounts = useMemo(
    () => accounts.filter((account) => account.isActive !== false),
    [accounts]
  );

  const accountOptions = activeAccounts.map((account) => ({
    value: account._id || account.id,
    label: `${account.name} (${account.currency || "ETB"})`,
  }));

  const selectedAccount = activeAccounts.find(
    (account) =>
      (account._id || account.id) === values.accountId
  );

  const currency = selectedAccount?.currency || goal?.account?.currency || "ETB";

  const priorityOptions = [
    { value: "LOW", label: "Low priority" },
    { value: "MEDIUM", label: "Medium priority" },
    { value: "HIGH", label: "High priority" },
  ];

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: "",
    }));
  }

  function validate() {
    const nextErrors = {};

    const amount = Number(values.targetAmount);
    const amountIsValid =
      values.targetAmount.trim() !== "" &&
      Number.isFinite(amount) &&
      amount > 0 &&
      /^\d+(\.\d{1,2})?$/.test(values.targetAmount.trim());

    if (!values.name.trim()) {
      nextErrors.name = "Goal name is required.";
    } else if (values.name.trim().length > 100) {
      nextErrors.name = "Goal name cannot exceed 100 characters.";
    }

    if (
      values.description.trim().length > 1000
    ) {
      nextErrors.description =
        "Description cannot exceed 1000 characters.";
    }

    if (!isEditing && !values.accountId) {
      nextErrors.accountId = "Select an account for this goal.";
    } else if (
      !isEditing &&
      !activeAccounts.some(
        (account) =>
          (account._id || account.id) === values.accountId
      )
    ) {
      nextErrors.accountId = "Select an active account.";
    }

    if (!amountIsValid) {
      nextErrors.targetAmount =
        "Enter a valid amount greater than zero with up to two decimal places.";
    } else if (
      !Number.isSafeInteger(Math.round(amount * 100)) ||
      Math.round(amount * 100) > 1_000_000_000
    ) {
      nextErrors.targetAmount = "The target amount is too large.";
    }

    if (
      values.targetDate &&
      Number.isNaN(new Date(`${values.targetDate}T00:00:00`).getTime())
    ) {
      nextErrors.targetDate = "Enter a valid target date.";
    }

    if (!["LOW", "MEDIUM", "HIGH"].includes(values.priority)) {
      nextErrors.priority = "Select a valid priority.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (submitting || !validate()) return;

    const commonData = {
      name: values.name.trim(),
      description: values.description.trim() || null,
      targetAmountCents: Math.round(
        Number(values.targetAmount) * 100
      ),
      targetDate: values.targetDate || null,
      priority: values.priority,
    };

    const payload = isEditing
      ? commonData
      : {
          ...commonData,
          accountId: values.accountId,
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
          <Target size={20} aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-text-primary">
            {isEditing ? "Update savings goal" : "Create a savings goal"}
          </h3>

          <p className="mt-1 text-xs leading-5 text-text-secondary">
            {isEditing
              ? "Update your target and goal details."
              : "Set a savings target and track your progress toward it."}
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
        label="Goal name"
        name="name"
        value={values.name}
        onChange={handleChange}
        placeholder="e.g. Buy a new laptop"
        required
        maxLength={100}
        error={errors.name}
      />

      <Input
        label="Description (optional)"
        name="description"
        value={values.description}
        onChange={handleChange}
        placeholder="Describe what you are saving for..."
        maxLength={1000}
        error={errors.description}
      />

      <Select
        label="Savings account"
        name="accountId"
        value={values.accountId}
        onChange={handleChange}
        options={accountOptions}
        placeholder={
          activeAccounts.length
            ? "Choose an account"
            : "No active accounts available"
        }
        disabled={isEditing || activeAccounts.length === 0}
        required={!isEditing}
        error={errors.accountId}
        hint={
          isEditing
            ? "The account linked to this goal cannot be changed."
            : "Choose the account associated with this savings goal."
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label={`Target amount (${currency})`}
          name="targetAmount"
          type="number"
          value={values.targetAmount}
          onChange={handleChange}
          placeholder="0.00"
          min="0.01"
          step="0.01"
          required
          error={errors.targetAmount}
        />

        <Input
          label="Target date (optional)"
          name="targetDate"
          type="date"
          value={values.targetDate}
          onChange={handleChange}
          error={errors.targetDate}
        />
      </div>

      <Select
        label="Priority"
        name="priority"
        value={values.priority}
        onChange={handleChange}
        options={priorityOptions}
        required
        error={errors.priority}
        hint="Choose how important this savings goal is to you."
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

        <Button
          type="submit"
          loading={submitting}
          disabled={!isEditing && activeAccounts.length === 0}
        >
          {isEditing ? "Save changes" : "Create savings goal"}
        </Button>
      </div>
    </form>
  );
}

export default SavingsGoalForm;
