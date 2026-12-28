
import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Save,
  Tag,
  X,
} from "lucide-react";

import transactionApi from "../../api/transaction.api";
import accountApi from "../../api/account.api";
import categoryApi from "../../api/category.api";
import tagApi from "../../api/tag.api";

import Button from "../common/Button";
import Card from "../common/Card";
import Input from "../common/Input";
import Select from "../common/Select";
import Loader from "../common/Loader";
import AttachmentUpload from "./AttachmentUpload";

const TRANSACTION_TYPES = {
  EXPENSE: "EXPENSE",
  INCOME: "INCOME",
};

const TRANSACTION_STATUSES = [
  { value: "COMPLETED", label: "Completed" },
  { value: "PENDING", label: "Pending" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "FAILED", label: "Failed" },
];

const PAYMENT_METHODS = [
  { value: "CASH", label: "Cash" },
  { value: "BANK_TRANSFER", label: "Bank transfer" },
  { value: "CARD", label: "Card" },
  { value: "MOBILE_MONEY", label: "Mobile money" },
  { value: "OTHER", label: "Other" },
];

function getErrorMessage(error, fallback) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
}

function getLocalDateValue(value) {
  if (!value) {
    const now = new Date();
    const localDate = new Date(
      now.getTime() - now.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 16);
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
}

function getInitialFormData(transaction) {
  return {
    transactionType:
      transaction?.transactionType || TRANSACTION_TYPES.EXPENSE,
    title: transaction?.title || "",
    amount:
      transaction?.amountCents != null
        ? (transaction.amountCents / 100).toFixed(2)
        : "",
    categoryId:
      transaction?.category?._id ||
      transaction?.category ||
      transaction?.categoryId ||
      "",
    fromAccount:
      transaction?.fromAccount?._id ||
      transaction?.fromAccount ||
      "",
    toAccount:
      transaction?.toAccount?._id ||
      transaction?.toAccount ||
      "",
    transactionDate: getLocalDateValue(
      transaction?.transactionDate
    ),
    status: transaction?.status || "COMPLETED",
    paymentMethod: transaction?.paymentMethod || "",
    description: transaction?.description || "",
    referenceNumber: transaction?.referenceNumber || "",
    location: transaction?.location || "",
    tags: (transaction?.tags || []).map((tag) =>
      typeof tag === "string"
        ? tag
        : tag?._id || tag?.name || ""
    ).filter(Boolean),
  };
}

function getList(response, key) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.[key])) return response[key];
  if (Array.isArray(response?.items)) return response.items;

  return [];
}

function TransactionForm({
  transaction = null,
  onSuccess,
  onCancel,
  className = "",
}) {
  const isEditing = Boolean(transaction?._id);

  const [formData, setFormData] = useState(() =>
    getInitialFormData(transaction)
  );

  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [availableTags, setAvailableTags] = useState([]);

  const [tagInput, setTagInput] = useState("");
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [savedTransaction, setSavedTransaction] = useState(
    transaction
  );

  useEffect(() => {
    setFormData(getInitialFormData(transaction));
    setSavedTransaction(transaction);
  }, [transaction]);

  useEffect(() => {
    let active = true;

    async function loadFormOptions() {
      setLoadingOptions(true);
      setError("");

      try {
        const [accountResponse, categoryResponse, tagResponse] =
          await Promise.all([
            accountApi.getAccounts(),
            categoryApi.getCategories(),
            tagApi.getTags(),
          ]);

        if (!active) return;

        setAccounts(
          getList(accountResponse, "accounts").filter(
            (account) => account.isActive !== false
          )
        );

        setCategories(
          getList(categoryResponse, "categories").filter(
            (category) => category.isActive !== false
          )
        );

        setAvailableTags(getList(tagResponse, "tags"));
      } catch (requestError) {
        if (!active) return;

        setError(
          getErrorMessage(
            requestError,
            "Unable to load the form options. Please try again."
          )
        );
      } finally {
        if (active) setLoadingOptions(false);
      }
    }

    loadFormOptions();

    return () => {
      active = false;
    };
  }, []);

  const filteredCategories = useMemo(
    () =>
      categories.filter(
        (category) =>
          category.transactionType === formData.transactionType
      ),
    [categories, formData.transactionType]
  );

  const accountOptions = useMemo(
    () =>
      accounts.map((account) => ({
        value: account._id,
        label: `${account.name} · ${account.currency || ""}`,
      })),
    [accounts]
  );

  const categoryOptions = useMemo(
    () =>
      filteredCategories.map((category) => ({
        value: category._id,
        label: category.name,
      })),
    [filteredCategories]
  );

  const tagSuggestions = useMemo(() => {
    const query = tagInput.trim().toLowerCase();

    if (!query) return [];

    return availableTags
      .filter(
        (tag) =>
          tag.name?.toLowerCase().includes(query) &&
          !formData.tags.includes(tag._id) &&
          !formData.tags.some(
            (selected) =>
              selected.toLowerCase() === tag.name.toLowerCase()
          )
      )
      .slice(0, 5);
  }, [availableTags, formData.tags, tagInput]);

  function updateField(field, value) {
    setFormData((current) => {
      const updated = {
        ...current,
        [field]: value,
      };

      if (field === "transactionType") {
        updated.categoryId = "";
        updated.fromAccount = "";
        updated.toAccount = "";
      }

      return updated;
    });

    setFieldErrors((current) => ({
      ...current,
      [field]: "",
    }));

    setError("");
  }

  function addTag(value) {
    const normalized = value.trim().replace(/^#/, "");

    if (!normalized) return;

    if (normalized.length > 50) {
      setError("Tag names cannot exceed 50 characters.");
      return;
    }

    const alreadyExists = formData.tags.some(
      (tag) => tag.toLowerCase() === normalized.toLowerCase()
    );

    if (alreadyExists) {
      setTagInput("");
      return;
    }

    if (formData.tags.length >= 10) {
      setError("You can add a maximum of 10 tags.");
      return;
    }

    setFormData((current) => ({
      ...current,
      tags: [...current.tags, normalized],
    }));

    setTagInput("");
    setError("");
  }

  function removeTag(tagToRemove) {
    setFormData((current) => ({
      ...current,
      tags: current.tags.filter(
        (tag) => tag !== tagToRemove
      ),
    }));
  }

  function handleTagKeyDown(event) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag(tagInput);
    }

    if (
      event.key === "Backspace" &&
      !tagInput &&
      formData.tags.length > 0
    ) {
      removeTag(formData.tags[formData.tags.length - 1]);
    }
  }

  function validateForm() {
    const errors = {};

    const amount = Number(formData.amount);

    if (!formData.title.trim()) {
      errors.title = "Transaction title is required.";
    } else if (formData.title.trim().length > 150) {
      errors.title = "Title cannot exceed 150 characters.";
    }

    if (
      !formData.amount ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      errors.amount = "Enter an amount greater than zero.";
    } else if (
      !Number.isSafeInteger(Math.round(amount * 100)) ||
      Math.round(amount * 100) > 1_000_000_000
    ) {
      errors.amount = "Enter a valid transaction amount.";
    }

    if (!formData.transactionDate) {
      errors.transactionDate = "Transaction date is required.";
    } else if (
      Number.isNaN(new Date(formData.transactionDate).getTime())
    ) {
      errors.transactionDate = "Enter a valid transaction date.";
    }

    if (
      formData.transactionType === TRANSACTION_TYPES.EXPENSE &&
      !formData.fromAccount
    ) {
      errors.fromAccount = "Select the account used for this expense.";
    }

    if (
      formData.transactionType === TRANSACTION_TYPES.INCOME &&
      !formData.toAccount
    ) {
      errors.toAccount = "Select the account receiving this income.";
    }

    if (
      formData.description.length > 2000
    ) {
      errors.description = "Description cannot exceed 2000 characters.";
    }

    if (formData.tags.length > 10) {
      errors.tags = "You can add a maximum of 10 tags.";
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting || !validateForm()) return;

    setSubmitting(true);
    setError("");

    const amountCents = Math.round(
      Number(formData.amount) * 100
    );

    const payload = {
      transactionType: formData.transactionType,
      amountCents,
      title: formData.title.trim(),
      transactionDate: new Date(
        formData.transactionDate
      ).toISOString(),
      status: formData.status,
      tags: formData.tags,
      description: formData.description.trim() || null,
      categoryId: formData.categoryId || null,
      paymentMethod: formData.paymentMethod || null,
      referenceNumber:
        formData.referenceNumber.trim() || null,
      location: formData.location.trim() || null,
    };

    if (formData.transactionType === TRANSACTION_TYPES.EXPENSE) {
      payload.fromAccount = formData.fromAccount;
    } else {
      payload.toAccount = formData.toAccount;
    }

    try {
      let response;

      if (isEditing) {
        response = await transactionApi.updateTransaction(
          transaction._id,
          payload
        );
      } else {
        response = await transactionApi.createTransaction(
          payload
        );
      }

      const saved = response?.transaction || response;

      setSavedTransaction(saved);

      if (onSuccess) {
        onSuccess(saved);
      }
    } catch (submitError) {
      setError(
        getErrorMessage(
          submitError,
          `Unable to ${isEditing ? "update" : "create"} the transaction.`
        )
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingOptions) {
    return (
      <Card className={className}>
        <Loader
          size="lg"
          label="Preparing transaction form..."
          className="py-12"
        />
      </Card>
    );
  }

  if (error && accounts.length === 0 && categories.length === 0) {
    return (
      <Card className={className}>
        <div className="flex items-start gap-3 text-expense-text">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">
              Unable to prepare the transaction form.
            </p>
            <p className="mt-1 text-sm">{error}</p>
          </div>
        </div>
      </Card>
    );
  }

  if (savedTransaction?._id && !submitting) {
    return (
      <div className={`space-y-5 ${className}`}>
        <Card>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-income-subtle text-income-text">
              <Save size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-base font-semibold text-text-primary">
                Transaction saved
              </h3>
              <p className="mt-1 text-sm text-text-secondary">
                {isEditing
                  ? "Your transaction changes have been saved."
                  : "Your transaction has been created successfully."}
              </p>
            </div>
          </div>
        </Card>

        <AttachmentUpload
          transactionId={savedTransaction._id}
        />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={() => onCancel?.()}
          >
            Close
          </Button>

          <Button onClick={() => onSuccess?.(savedTransaction)}>
            Done
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={`space-y-5 ${className}`}
    >
      <Card>
        <div className="space-y-5">
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              {isEditing ? "Edit transaction" : "New transaction"}
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Enter the transaction information below.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                updateField("transactionType", "EXPENSE")
              }
              aria-pressed={
                formData.transactionType === "EXPENSE"
              }
              className={`
                flex
                items-center
                justify-center
                gap-2
                rounded-lg
                border
                px-3
                py-3
                text-sm
                font-semibold
                transition-colors
                ${
                  formData.transactionType === "EXPENSE"
                    ? "border-expense bg-expense-subtle text-expense-text"
                    : "border-border-default bg-surface text-text-secondary hover:bg-surface-secondary"
                }
              `}
            >
              <ArrowUpRight size={18} />
              Expense
            </button>

            <button
              type="button"
              onClick={() =>
                updateField("transactionType", "INCOME")
              }
              aria-pressed={
                formData.transactionType === "INCOME"
              }
              className={`
                flex
                items-center
                justify-center
                gap-2
                rounded-lg
                border
                px-3
                py-3
                text-sm
                font-semibold
                transition-colors
                ${
                  formData.transactionType === "INCOME"
                    ? "border-income bg-income-subtle text-income-text"
                    : "border-border-default bg-surface text-text-secondary hover:bg-surface-secondary"
                }
              `}
            >
              <ArrowDownLeft size={18} />
              Income
            </button>
          </div>

          <Input
            label="Transaction title"
            value={formData.title}
            onChange={(event) =>
              updateField("title", event.target.value)
            }
            placeholder={
              formData.transactionType === "EXPENSE"
                ? "e.g. Grocery shopping"
                : "e.g. Monthly salary"
            }
            required
            maxLength={150}
            error={fieldErrors.title}
          />

          <Input
            label="Amount"
            type="number"
            value={formData.amount}
            onChange={(event) =>
              updateField("amount", event.target.value)
            }
            placeholder="0.00"
            min="0.01"
            step="0.01"
            required
            error={fieldErrors.amount}
            hint="Enter the amount in your account's currency."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label={
                formData.transactionType === "EXPENSE"
                  ? "Paid from account"
                  : "Received into account"
              }
              value={
                formData.transactionType === "EXPENSE"
                  ? formData.fromAccount
                  : formData.toAccount
              }
              onChange={(event) =>
                updateField(
                  formData.transactionType === "EXPENSE"
                    ? "fromAccount"
                    : "toAccount",
                  event.target.value
                )
              }
              options={accountOptions}
              placeholder="Select account"
              required
              error={
                formData.transactionType === "EXPENSE"
                  ? fieldErrors.fromAccount
                  : fieldErrors.toAccount
              }
            />

            <Select
              label="Category"
              value={formData.categoryId}
              onChange={(event) =>
                updateField("categoryId", event.target.value)
              }
              options={categoryOptions}
              placeholder="Uncategorized"
            />
          </div>

          {accounts.length === 0 && (
            <p className="text-sm text-warning-text">
              You need an active account before recording a transaction.
            </p>
          )}

          {filteredCategories.length === 0 && (
            <p className="text-xs text-text-secondary">
              No categories are available for this transaction type. You can continue without a category.
            </p>
          )}

          <Input
            label="Date and time"
            type="datetime-local"
            value={formData.transactionDate}
            onChange={(event) =>
              updateField("transactionDate", event.target.value)
            }
            required
            error={fieldErrors.transactionDate}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Status"
              value={formData.status}
              onChange={(event) =>
                updateField("status", event.target.value)
              }
              options={TRANSACTION_STATUSES}
              required
            />

            <Select
              label="Payment method"
              value={formData.paymentMethod}
              onChange={(event) =>
                updateField("paymentMethod", event.target.value)
              }
              options={PAYMENT_METHODS}
              placeholder="Select method"
            />
          </div>
        </div>
      </Card>

      <Card>
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Additional details
            </h3>
            <p className="mt-1 text-sm text-text-secondary">
              Add optional information to help identify this transaction.
            </p>
          </div>

          <Input
            label="Reference number"
            value={formData.referenceNumber}
            onChange={(event) =>
              updateField("referenceNumber", event.target.value)
            }
            placeholder="e.g. Receipt or transfer reference"
            maxLength={100}
          />

          <Input
            label="Location"
            value={formData.location}
            onChange={(event) =>
              updateField("location", event.target.value)
            }
            placeholder="e.g. Addis Ababa"
            maxLength={255}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="transaction-description"
              className="text-sm font-medium text-text-primary"
            >
              Description
            </label>

            <textarea
              id="transaction-description"
              value={formData.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              rows={4}
              maxLength={2000}
              placeholder="Add notes about this transaction..."
              className="
                w-full
                resize-y
                rounded-default
                border
                border-border-default
                bg-surface
                px-3
                py-2.5
                text-sm
                text-text-primary
                outline-none
                transition-colors
                placeholder:text-text-tertiary
                focus:border-navy-900
                focus:ring-1
                focus:ring-navy-900
              "
            />

            <div className="flex justify-between gap-3">
              {fieldErrors.description ? (
                <p className="text-xs text-expense">
                  {fieldErrors.description}
                </p>
              ) : (
                <span />
              )}

              <span className="text-xs text-text-tertiary">
                {formData.description.length}/2000
              </span>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Tag size={17} className="text-text-secondary" />
            <h3 className="text-base font-semibold text-text-primary">
              Tags
            </h3>
            <span className="text-xs text-text-secondary">
              {formData.tags.length}/10
            </span>
          </div>

          <div className="flex gap-2">
            <div className="min-w-0 flex-1">
              <Input
                value={tagInput}
                onChange={(event) =>
                  setTagInput(event.target.value)
                }
                onKeyDown={handleTagKeyDown}
                placeholder="Type a tag and press Enter"
                disabled={formData.tags.length >= 10}
              />
            </div>

            <Button
              type="button"
              variant="secondary"
              onClick={() => addTag(tagInput)}
              disabled={
                !tagInput.trim() ||
                formData.tags.length >= 10
              }
            >
              <Plus size={16} />
              Add
            </Button>
          </div>

          {tagSuggestions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tagSuggestions.map((tag) => (
                <button
                  key={tag._id}
                  type="button"
                  onClick={() => addTag(tag.name)}
                  className="rounded-full border border-border-default bg-surface-secondary px-3 py-1.5 text-xs text-text-secondary transition-colors hover:border-navy-900 hover:text-navy-900"
                >
                  + {tag.name}
                </button>
              ))}
            </div>
          )}

          {formData.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-surface-secondary px-3 py-1.5 text-xs font-medium text-text-primary"
                >
                  <span className="max-w-48 truncate">
                    {tag}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    aria-label={`Remove ${tag} tag`}
                    className="shrink-0 rounded-full text-text-secondary hover:text-expense-text"
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}

          {fieldErrors.tags && (
            <p className="text-xs text-expense">
              {fieldErrors.tags}
            </p>
          )}
        </div>
      </Card>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-expense/20 bg-expense-subtle p-3 text-sm text-expense-text"
        >
          <AlertCircle
            size={17}
            className="mt-0.5 shrink-0"
          />
          <p>{error}</p>
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
        )}

        <Button
          type="submit"
          loading={submitting}
          disabled={accounts.length === 0}
        >
          <Save size={16} />
          {isEditing ? "Save changes" : "Save transaction"}
        </Button>
      </div>
    </form>
  );
}

export default TransactionForm;
