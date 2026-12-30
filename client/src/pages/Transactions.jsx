
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Plus,
  RefreshCw,
  ReceiptText,
  X,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";

import TransactionFilters from "../components/transaction/TransactionFilters";
import TransactionList from "../components/transaction/TransactionList";
import TransactionForm from "../components/transaction/TransactionForm";

import transactionApi from "../api/transaction.api";
import accountApi from "../api/account.api";
import categoryApi from "../api/category.api";

const PAGE_SIZE = 20;

const INITIAL_FILTERS = {
  search: "",
  transactionType: "",
  status: "",
  accountId: "",
  categoryId: "",
  startDate: "",
  endDate: "",
  minAmount: "",
  maxAmount: "",
  sortBy: "transactionDate",
  sortOrder: "desc",
};

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
}

function getId(item) {
  if (!item) return null;

  return item._id || item.id || null;
}

function getTransactionAccount(transaction) {
  return transaction.transactionType === "INCOME"
    ? transaction.toAccount
    : transaction.fromAccount;
}

function getAccountCurrency(account, accountsById) {
  if (!account) return null;

  if (typeof account === "object" && account.currency) {
    return account.currency;
  }

  const accountId =
    typeof account === "object"
      ? getId(account)
      : account;

  return accountId
    ? accountsById.get(String(accountId))?.currency || null
    : null;
}

function enrichTransactionCurrencies(transactions, accountsById) {
  if (!Array.isArray(transactions)) return [];

  return transactions.map((transaction) => {
    const fromAccount = transaction.fromAccount;
    const toAccount = transaction.toAccount;

    const currency = getAccountCurrency(
      getTransactionAccount(transaction),
      accountsById
    );

    return {
      ...transaction,
      fromAccount:
        fromAccount && typeof fromAccount === "object"
          ? {
              ...fromAccount,
              currency:
                getAccountCurrency(fromAccount, accountsById) ||
                fromAccount.currency,
            }
          : fromAccount,
      toAccount:
        toAccount && typeof toAccount === "object"
          ? {
              ...toAccount,
              currency:
                getAccountCurrency(toAccount, accountsById) ||
                toAccount.currency,
            }
          : toAccount,
      currency: currency || transaction.currency,
    };
  });
}

function TransactionDetailsModal({ transaction, onClose }) {
  if (!transaction) return null;

  const account =
    transaction.transactionType === "INCOME"
      ? transaction.toAccount
      : transaction.fromAccount;

  const currency = account?.currency || transaction.currency;

  let amount = "—";

  if (
    Number.isSafeInteger(transaction.amountCents) &&
    currency
  ) {
    try {
      amount = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(transaction.amountCents / 100);
    } catch {
      amount = "—";
    }
  }

  const details = [
    {
      label: "Transaction type",
      value:
        transaction.transactionType === "INCOME"
          ? "Income"
          : "Expense",
    },
    {
      label: "Amount",
      value: amount,
    },
    {
      label: "Category",
      value: transaction.category?.name || "Uncategorized",
    },
    {
      label: "Account",
      value: account?.name || "—",
    },
    {
      label: "Status",
      value: transaction.status || "—",
    },
    {
      label: "Date",
      value: transaction.transactionDate
        ? new Date(transaction.transactionDate).toLocaleString()
        : "—",
    },
    {
      label: "Payment method",
      value: transaction.paymentMethod || "—",
    },
    {
      label: "Reference number",
      value: transaction.referenceNumber || "—",
    },
    {
      label: "Location",
      value: transaction.location || "—",
    },
  ];

  return (
    <Modal
      isOpen={Boolean(transaction)}
      onClose={onClose}
      title="Transaction details"
      size="lg"
    >
      <div className="space-y-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-text-tertiary">
            Transaction
          </p>
          <h3 className="mt-1 break-words text-lg font-semibold text-navy-900">
            {transaction.title || "Untitled transaction"}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {details.map((detail) => (
            <div
              key={detail.label}
              className="min-w-0 rounded-lg border border-border-default bg-canvas p-3"
            >
              <p className="text-xs text-text-secondary">
                {detail.label}
              </p>
              <p className="mt-1 break-words text-sm font-medium text-text-primary">
                {detail.value}
              </p>
            </div>
          ))}
        </div>

        {transaction.description && (
          <div>
            <h4 className="text-sm font-semibold text-text-primary">
              Description
            </h4>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-text-secondary">
              {transaction.description}
            </p>
          </div>
        )}

        {Array.isArray(transaction.tags) &&
          transaction.tags.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-text-primary">
                Tags
              </h4>
              <div className="mt-2 flex flex-wrap gap-2">
                {transaction.tags.map((tag, index) => (
                  <span
                    key={tag._id || tag.name || index}
                    className="rounded-full bg-surface-secondary px-3 py-1.5 text-xs text-text-secondary"
                  >
                    {typeof tag === "string"
                      ? tag
                      : tag.name || "Tag"}
                  </span>
                ))}
              </div>
            </div>
          )}

        <div className="flex justify-end">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function Transactions() {
  const navigate = useNavigate();
  const location = useLocation();

  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [optionsError, setOptionsError] = useState(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [viewingTransaction, setViewingTransaction] = useState(null);
  const [deletingTransaction, setDeletingTransaction] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const accountsById = useMemo(
    () =>
      new Map(
        accounts
          .map((account) => [String(getId(account)), account])
          .filter(([id]) => id !== "null")
      ),
    [accounts]
  );

  const requestFilters = useMemo(() => {
    return {
      page,
      limit: PAGE_SIZE,
      search: filters.search.trim() || undefined,
      transactionType: filters.transactionType || undefined,
      status: filters.status || undefined,
      accountId: filters.accountId || undefined,
      categoryId: filters.categoryId || undefined,
      startDate: filters.startDate
        ? new Date(`${filters.startDate}T00:00:00`).toISOString()
        : undefined,
      endDate: filters.endDate
        ? new Date(`${filters.endDate}T23:59:59.999`).toISOString()
        : undefined,
      minAmount:
        filters.minAmount !== ""
          ? Number(filters.minAmount)
          : undefined,
      maxAmount:
        filters.maxAmount !== ""
          ? Number(filters.maxAmount)
          : undefined,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
    };
  }, [filters, page]);

  const loadOptions = useCallback(async (signal) => {
    setOptionsLoading(true);
    setOptionsError(null);

    try {
      const [accountResponse, categoryResponse] = await Promise.all([
        accountApi.getAccounts({}, { signal }),
        categoryApi.getCategories({}, { signal }),
      ]);

      if (signal.aborted) return;

      setAccounts(accountResponse?.accounts || []);
      setCategories(categoryResponse?.categories || []);
    } catch (requestError) {
      if (
        signal.aborted ||
        requestError?.code === "ERR_CANCELED"
      ) {
        return;
      }

      setOptionsError(getErrorMessage(requestError));
    } finally {
      if (!signal.aborted) {
        setOptionsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    loadOptions(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadOptions]);

  const loadTransactions = useCallback(async (signal) => {
    setLoading(true);
    setError(null);

    try {
      const response = await transactionApi.getTransactions(
        requestFilters,
        { signal }
      );

      if (signal.aborted) return;

      const items = Array.isArray(response?.items)
        ? response.items
        : [];

      setTransactions(
        enrichTransactionCurrencies(items, accountsById)
      );
      setPagination(response?.pagination || null);
    } catch (requestError) {
      if (
        signal.aborted ||
        requestError?.code === "ERR_CANCELED"
      ) {
        return;
      }

      setError(getErrorMessage(requestError));
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, [requestFilters, accountsById]);

  useEffect(() => {
    const controller = new AbortController();

    const timeout = window.setTimeout(() => {
      loadTransactions(controller.signal);
    }, filters.search ? 350 : 0);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [loadTransactions, refreshKey, filters.search]);

  useEffect(() => {
    if (!location.state?.openCreateTransaction) return;

    setEditingTransaction(null);
    setFormOpen(true);

    const requestedType = location.state.transactionType;

    if (
      requestedType === "INCOME" ||
      requestedType === "EXPENSE"
    ) {
      setFilters((current) => ({
        ...current,
        transactionType: current.transactionType,
      }));
    }

    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [location, navigate]);

  const refreshTransactions = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  const handleFilterChange = useCallback((nextFilters) => {
    setFilters(nextFilters);
    setPage(1);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  }, []);

  const openCreateForm = useCallback(() => {
    setEditingTransaction(null);
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    setFormOpen(false);
    setEditingTransaction(null);
  }, []);

  const openEditForm = useCallback((transaction) => {
    setEditingTransaction(transaction);
    setFormOpen(true);
  }, []);

  const handleFormSuccess = useCallback(() => {
    refreshTransactions();
  }, [refreshTransactions]);

  const handleDelete = useCallback(async () => {
    if (!deletingTransaction?._id || deleting) return;

    setDeleting(true);
    setDeleteError("");

    try {
      await transactionApi.deleteTransaction(
        deletingTransaction._id
      );

      setDeletingTransaction(null);
      setDeleting(false);

      if (
        transactions.length === 1 &&
        page > 1
      ) {
        setPage((current) => current - 1);
      } else {
        refreshTransactions();
      }
    } catch (requestError) {
      setDeleteError(getErrorMessage(requestError));
      setDeleting(false);
    }
  }, [
    deletingTransaction,
    deleting,
    transactions.length,
    page,
    refreshTransactions,
  ]);

  const handlePageChange = useCallback((nextPage) => {
    setPage(nextPage);
  }, []);

  return (
    <MainLayout
      title="Transactions"
      description="Track and manage your income and expenses."
    >
      <div className="mx-auto w-full max-w-[1440px] space-y-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-navy-900">
              All transactions
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Review, search, filter, and manage your financial activity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              onClick={refreshTransactions}
              disabled={loading}
            >
              <RefreshCw size={16} aria-hidden="true" />
              Refresh
            </Button>

            <Button onClick={openCreateForm}>
              <Plus size={17} aria-hidden="true" />
              Add transaction
            </Button>
          </div>
        </section>

        {optionsError && (
          <div
            role="alert"
            className="flex flex-col gap-2 rounded-lg border border-expense/30 bg-expense-subtle p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-sm text-expense-text">
              Account and category filters could not be loaded: {optionsError}
            </p>

            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                const controller = new AbortController();
                loadOptions(controller.signal);
              }}
            >
              Retry
            </Button>
          </div>
        )}

        <Card padding="p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <ReceiptText
              size={18}
              className="text-text-secondary"
              aria-hidden="true"
            />
            <h3 className="text-sm font-semibold text-text-primary">
              Find transactions
            </h3>
          </div>

          <TransactionFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            accounts={accounts}
            categories={categories}
            onClear={clearFilters}
            loading={loading || optionsLoading}
          />
        </Card>

        <section className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-semibold text-navy-900">
                Transaction history
              </h3>
              <p className="mt-1 text-xs text-text-secondary">
                {pagination
                  ? `${pagination.total} transaction${pagination.total === 1 ? "" : "s"} found`
                  : "Your recorded financial activity"}
              </p>
            </div>

            {(filters.transactionType ||
              filters.status ||
              filters.accountId ||
              filters.categoryId ||
              filters.startDate ||
              filters.endDate ||
              filters.minAmount !== "" ||
              filters.maxAmount !== "" ||
              filters.search.trim()) && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-text-secondary transition-colors hover:text-navy-900"
              >
                <X size={15} aria-hidden="true" />
                Clear filters
              </button>
            )}
          </div>

          <TransactionList
            transactions={transactions}
            pagination={pagination}
            loading={loading}
            error={error}
            locale="en-US"
            onPageChange={handlePageChange}
            
            onView={(transaction) => {
                   const transactionId = getId(transaction);

                   if (transactionId) {
                   navigate(`/transactions/${transactionId}`);
                          }
                        }}
            onEdit={openEditForm}
            onDelete={setDeletingTransaction}
            onAddTransaction={openCreateForm}
            onRetry={refreshTransactions}
          />
        </section>
      </div>

      <Modal
        isOpen={formOpen}
        onClose={closeForm}
        title={
          editingTransaction
            ? "Edit transaction"
            : "Add transaction"
        }
        size="xl"
        className="max-h-[94vh]"
      >
        <TransactionForm
          transaction={editingTransaction}
          onSuccess={handleFormSuccess}
          onCancel={closeForm}
        />
      </Modal>

      <TransactionDetailsModal
        transaction={viewingTransaction}
        onClose={() => setViewingTransaction(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingTransaction)}
        onClose={() => {
          if (!deleting) {
            setDeletingTransaction(null);
            setDeleteError("");
          }
        }}
        onConfirm={handleDelete}
        title="Delete transaction?"
        message={
          deleteError ||
          `Are you sure you want to delete "${deletingTransaction?.title || "this transaction"}"? This action cannot be undone.`
        }
        confirmText="Delete transaction"
        loading={deleting}
        variant="danger"
      />
    </MainLayout>
  );
}

export default Transactions;
