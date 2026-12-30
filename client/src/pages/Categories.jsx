
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import MainLayout from "../components/layout/MainLayout";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";

import CategoryList from "../components/category/CategoryList";
import CategoryForm from "../components/category/CategoryForm";

import categoryApi from "../api/category.api";

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const [confirmAction, setConfirmAction] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  const loadCategories = useCallback(async (signal) => {
    setLoading(true);
    setLoadError(null);

    try {
      const result = await categoryApi.getCategories(
        {},
        { signal }
      );

      if (signal?.aborted) return;

      setCategories(
        Array.isArray(result?.categories)
          ? result.categories
          : []
      );
    } catch (error) {
      if (
        signal?.aborted ||
        error?.code === "ERR_CANCELED"
      ) {
        return;
      }

      setLoadError(getErrorMessage(error));
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    loadCategories(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadCategories]);

  const closeForm = useCallback(() => {
    if (submitting) return;

    setFormOpen(false);
    setSelectedCategory(null);
    setFormError(null);
  }, [submitting]);

  const openCreateForm = () => {
    setSelectedCategory(null);
    setFormError(null);
    setActionError(null);
    setActionSuccess(null);
    setFormOpen(true);
  };

  const openEditForm = (category) => {
    setSelectedCategory(category);
    setFormError(null);
    setActionError(null);
    setActionSuccess(null);
    setFormOpen(true);
  };

  const handleSaveCategory = async (categoryData) => {
    setSubmitting(true);
    setFormError(null);
    setActionError(null);
    setActionSuccess(null);

    try {
      if (selectedCategory) {
        await categoryApi.updateCategory(
          selectedCategory._id,
          categoryData
        );

        setActionSuccess("Category updated successfully.");
      } else {
        await categoryApi.createCategory(categoryData);

        setActionSuccess("Category created successfully.");
      }

      setFormOpen(false);
      setSelectedCategory(null);

      await loadCategories();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const openDeactivateConfirmation = (category) => {
    setActionError(null);
    setActionSuccess(null);

    setConfirmAction({
      type: "deactivate",
      category,
    });
  };

  const openDeleteConfirmation = (category) => {
    setActionError(null);
    setActionSuccess(null);

    setConfirmAction({
      type: "delete",
      category,
    });
  };

  const closeConfirmation = useCallback(() => {
    if (actionLoading) return;

    setConfirmAction(null);
  }, [actionLoading]);

  const handleConfirmAction = async () => {
    if (!confirmAction) return;

    const { type, category } = confirmAction;

    setActionLoading(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      if (type === "deactivate") {
        await categoryApi.deactivateCategory(category._id);

        setActionSuccess(
          "Category deactivated successfully."
        );
      }

      if (type === "delete") {
        await categoryApi.deleteCategory(category._id);

        setActionSuccess(
          "Category deleted successfully."
        );
      }

      setConfirmAction(null);

      await loadCategories();
    } catch (error) {
      setActionError(getErrorMessage(error));
      setConfirmAction(null);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRefresh = () => {
    setActionError(null);
    setActionSuccess(null);
    loadCategories();
  };

  const confirmationIsDelete =
    confirmAction?.type === "delete";

  return (
    <MainLayout
      title="Categories"
      description="Organize your income and expenses with categories."
    >
      <div className="mx-auto w-full max-w-[1440px] space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-navy-900">
              Manage Categories
            </h2>

            <p className="mt-1 text-sm text-text-secondary">
              View system categories and manage your custom income and expense categories.
            </p>
          </div>

          <Button
            type="button"
            onClick={openCreateForm}
          >
            Add category
          </Button>
        </div>

        {actionError && (
          <div
            className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            role="alert"
          >
            {actionError}
          </div>
        )}

        {actionSuccess && (
          <div
            className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
            role="status"
          >
            {actionSuccess}
          </div>
        )}

        {loadError && (
          <div
            className="rounded-lg border border-red-200 bg-red-50 p-4"
            role="alert"
          >
            <p className="text-sm text-red-700">
              {loadError}
            </p>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="mt-3"
              onClick={handleRefresh}
            >
              Try again
            </Button>
          </div>
        )}

        {loading ? (
          <div className="rounded-lg border border-border-default bg-surface px-4 py-12 text-center">
            <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-navy-900 border-t-transparent" />
            <p className="mt-3 text-sm text-text-secondary">
              Loading categories...
            </p>
          </div>
        ) : !loadError ? (
          <CategoryList
            categories={categories}
            onEdit={openEditForm}
            onDeactivate={openDeactivateConfirmation}
            onDelete={openDeleteConfirmation}
          />
        ) : null}
      </div>

      <Modal
        isOpen={formOpen}
        onClose={closeForm}
        title={
          selectedCategory
            ? "Edit category"
            : "Create category"
        }
        size="md"
        closeOnOverlayClick={!submitting}
        closeOnEscape={!submitting}
      >
        <CategoryForm
          key={selectedCategory?._id || "new-category"}
          category={selectedCategory}
          onSubmit={handleSaveCategory}
          onCancel={closeForm}
          submitting={submitting}
          error={formError}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmAction)}
        onClose={closeConfirmation}
        onConfirm={handleConfirmAction}
        title={
          confirmationIsDelete
            ? "Delete category?"
            : "Deactivate category?"
        }
        message={
          confirmationIsDelete
            ? `Are you sure you want to delete "${confirmAction?.category?.name}"? This action cannot be undone. Categories in use by transactions, budgets, or recurring transactions cannot be deleted.`
            : `Are you sure you want to deactivate "${confirmAction?.category?.name}"? It will no longer appear in the active category list.`
        }
        confirmText={
          confirmationIsDelete
            ? "Delete category"
            : "Deactivate category"
        }
        loading={actionLoading}
      />
    </MainLayout>
  );
}

export default Categories;
