
import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";

import Button from "../common/Button";
import Input from "../common/Input";
import Select from "../common/Select";
import accountApi from "../../api/account.api";

const ACCOUNT_TYPE_OPTIONS = [
  { value: "CASH", label: "Cash" },
  { value: "BANK", label: "Bank account" },
  { value: "MOBILE_MONEY", label: "Mobile money" },
  { value: "SAVINGS", label: "Savings account" },
  { value: "OTHER", label: "Other" },
];

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Unable to save the account. Please try again."
  );
}

function AccountForm({
  account = null,
  defaultCurrency = "ETB",
  onSuccess,
  onCancel,
}) {
  const isEditing = Boolean(account?._id);

  const [form, setForm] = useState({
    name: "",
    accountType: "",
    currency: defaultCurrency,
    openingBalance: "0.00",
  });

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setForm({
      name: account?.name || "",
      accountType: account?.accountType || "",
      currency: account?.currency || defaultCurrency,
      openingBalance: account
        ? (Number(account.openingBalanceCents || 0) / 100).toFixed(2)
        : "0.00",
    });

    setError("");
    setFieldErrors({});
  }, [account, defaultCurrency]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: name === "currency" ? value.toUpperCase() : value,
    }));

    setFieldErrors((current) => ({
      ...current,
      [name]: "",
    }));

    setError("");
  }

  function validate() {
    const errors = {};

    if (!form.name.trim()) {
      errors.name = "Account name is required.";
    } else if (form.name.trim().length > 100) {
      errors.name = "Account name cannot exceed 100 characters.";
    }

    if (!form.accountType) {
      errors.accountType = "Select an account type.";
    }

    if (!/^[A-Z]{3}$/.test(form.currency.trim())) {
      errors.currency = "Enter a valid three-letter currency code.";
    }

    if (!isEditing) {
      const openingBalance = Number(form.openingBalance);

      if (
        form.openingBalance.trim() === "" ||
        !Number.isFinite(openingBalance) ||
        openingBalance < 0 ||
        !/^\d+(\.\d{1,2})?$/.test(form.openingBalance.trim())
      ) {
        errors.openingBalance =
          "Enter a valid non-negative amount with up to two decimal places.";
      } else if (
        !Number.isSafeInteger(Math.round(openingBalance * 100))
      ) {
        errors.openingBalance = "The opening balance is too large.";
      }
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting || !validate()) return;

    setSubmitting(true);
    setError("");

    try {
      const payload = {
        name: form.name.trim(),
        accountType: form.accountType,
        currency: form.currency.trim(),
      };

      if (!isEditing) {
        payload.openingBalanceCents = Math.round(
          Number(form.openingBalance) * 100
        );
      }

      const response = isEditing
        ? await accountApi.updateAccount(account._id, payload)
        : await accountApi.createAccount(payload);

      const savedAccount = response?.account || response;

      if (onSuccess) {
        await onSuccess(savedAccount);
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-start gap-3 rounded-lg border border-border-default bg-canvas p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-navy-900">
          <Wallet size={20} aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-text-primary">
            {isEditing ? "Update account details" : "Create an account"}
          </h3>
          <p className="mt-1 text-xs leading-5 text-text-secondary">
            {isEditing
              ? "Update the account name, type, or currency."
              : "Add a place where you keep or manage your money."}
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-expense/30 bg-expense-subtle px-4 py-3 text-sm text-expense-text"
        >
          {error}
        </div>
      )}

      <Input
        label="Account name"
        name="name"
        value={form.name}
        onChange={handleChange}
        placeholder="e.g. Main Bank Account"
        error={fieldErrors.name}
        required
        maxLength={100}
        autoComplete="off"
      />

      <Select
        label="Account type"
        name="accountType"
        value={form.accountType}
        onChange={handleChange}
        options={ACCOUNT_TYPE_OPTIONS}
        placeholder="Choose account type"
        error={fieldErrors.accountType}
        required
      />

      <Input
        label="Currency"
        name="currency"
        value={form.currency}
        onChange={handleChange}
        placeholder="ETB"
        error={fieldErrors.currency}
        hint="Use a three-letter currency code, such as ETB or USD."
        required
        maxLength={3}
        autoComplete="off"
      />

      {!isEditing && (
        <Input
          label="Opening balance"
          name="openingBalance"
          type="number"
          value={form.openingBalance}
          onChange={handleChange}
          placeholder="0.00"
          error={fieldErrors.openingBalance}
          hint="Enter the amount currently available in this account."
          min="0"
          step="0.01"
          required
        />
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-border-default pt-5 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={submitting}
          className="w-full sm:w-auto"
        >
          Cancel
        </Button>

        <Button
          type="submit"
          loading={submitting}
          className="w-full sm:w-auto"
        >
          {isEditing ? "Save changes" : "Create account"}
        </Button>
      </div>
    </form>
  );
}

export default AccountForm;
