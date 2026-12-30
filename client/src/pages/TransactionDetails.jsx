
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Edit,
  RefreshCw,
  Trash2,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Loader from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";

import TransactionForm from "../components/transaction/TransactionForm";
import TransactionDetailSummary from "../components/transaction/TransactionDetailSummary";
import TransactionDetailInformation from "../components/transaction/TransactionDetailInformation";
import TransactionDetailTags from "../components/transaction/TransactionDetailTags";
import TransactionDetailAttachments from "../components/transaction/TransactionDetailAttachments";

import transactionApi from "../api/transaction.api";

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
}

function TransactionDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const loadTransaction = useCallback(async (signal) => {
    setLoading(true);
    setError("");

    try {
      const response = await transactionApi.getTransactionById(
        id,
        { signal }
      );

      if (signal.aborted) return;

      setTransaction(response?.transaction || response || null);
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
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();

    loadTransaction(controller.signal);

    return () => controller.abort();
  }, [loadTransaction, refreshKey]);

  const handleRefresh = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  const handleUpdateSuccess = useCallback(() => {
    setEditOpen(false);
    handleRefresh();
  }, [handleRefresh]);

  const handleDelete = useCallback(async () => {
    if (!transaction?._id || deleting) return;

    setDeleting(true);
    setDeleteError("");

    try {
      await transactionApi.deleteTransaction(transaction._id);
      navigate("/transactions", { replace: true });
    } catch (requestError) {
      setDeleteError(getErrorMessage(requestError));
      setDeleting(false);
    }
  }, [transaction, deleting, navigate]);

  return (
    <MainLayout
      title="Transaction details"
      description="Review and manage this transaction."
    >
      <div className="mx-auto w-full max-w-[1200px] space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button
            variant="secondary"
            onClick={() => navigate("/transactions")}
          >
            <ArrowLeft size={16} />
            Back to transactions
          </Button>

          {transaction && !loading && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={handleRefresh}
                disabled={loading}
              >
                <RefreshCw size={16} />
                Refresh
              </Button>

              <Button onClick={() => setEditOpen(true)}>
                <Edit size={16} />
                Edit
              </Button>

              <Button
                variant="danger"
                onClick={() => {
                  setDeleteError("");
                  setDeleteOpen(true);
                }}
              >
                <Trash2 size={16} />
                Delete
              </Button>
            </div>
          )}
        </div>

        {loading ? (
          <Card>
            <Loader
              size="lg"
              label="Loading transaction details..."
              className="py-16"
            />
          </Card>
        ) : error ? (
          <EmptyState
            title="Unable to load transaction"
            description={error}
            action={{
              label: "Try again",
              onClick: handleRefresh,
            }}
            secondaryAction={{
              label: "Back to transactions",
              variant: "secondary",
              onClick: () => navigate("/transactions"),
            }}
          />
        ) : !transaction ? (
          <EmptyState
            title="Transaction not found"
            description="This transaction may have been deleted or may no longer be available."
            action={{
              label: "Back to transactions",
              onClick: () => navigate("/transactions"),
            }}
          />
        ) : (
          <div className="space-y-5">
            <TransactionDetailSummary
              transaction={transaction}
              locale="en-US"
            />

            <TransactionDetailInformation
              transaction={transaction}
              locale="en-US"
            />

            <TransactionDetailTags
              tags={transaction.tags || []}
            />

            <TransactionDetailAttachments
              transactionId={transaction._id}
            />
          </div>
        )}
      </div>

      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit transaction"
        size="xl"
        className="max-h-[94vh]"
      >
        {transaction && (
          <TransactionForm
            transaction={transaction}
            onSuccess={handleUpdateSuccess}
            onCancel={() => setEditOpen(false)}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => {
          if (!deleting) {
            setDeleteOpen(false);
            setDeleteError("");
          }
        }}
        onConfirm={handleDelete}
        title="Delete transaction?"
        message={
          deleteError ||
          `Are you sure you want to delete "${transaction?.title || "this transaction"}"? This action cannot be undone.`
        }
        confirmText="Delete transaction"
        loading={deleting}
        variant="danger"
      />
    </MainLayout>
  );
}

export default TransactionDetails;
