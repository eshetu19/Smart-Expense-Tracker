
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import MainLayout from "../components/layout/MainLayout";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";

import TagList from "../components/tag/TagList";
import TagForm from "../components/tag/TagForm";

import tagApi from "../api/tag.api";

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

function Tags() {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const [confirmTag, setConfirmTag] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  const loadTags = useCallback(async (signal) => {
    setLoading(true);
    setLoadError(null);

    try {
      const result = await tagApi.getTags(
        signal ? { signal } : {}
      );

      if (signal?.aborted) return;

      setTags(
        Array.isArray(result?.tags) ? result.tags : []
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

    loadTags(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadTags]);

  const closeForm = useCallback(() => {
    if (submitting) return;

    setFormOpen(false);
    setSelectedTag(null);
    setFormError(null);
  }, [submitting]);

  const openCreateForm = () => {
    setSelectedTag(null);
    setFormError(null);
    setActionError(null);
    setActionSuccess(null);
    setFormOpen(true);
  };

  const openEditForm = (tag) => {
    setSelectedTag(tag);
    setFormError(null);
    setActionError(null);
    setActionSuccess(null);
    setFormOpen(true);
  };

  const handleSaveTag = async (tagData) => {
    setSubmitting(true);
    setFormError(null);
    setActionError(null);
    setActionSuccess(null);

    try {
      if (selectedTag) {
        await tagApi.updateTag(selectedTag._id, tagData);
        setActionSuccess("Tag updated successfully.");
      } else {
        await tagApi.createTag(tagData);
        setActionSuccess("Tag created successfully.");
      }

      setFormOpen(false);
      setSelectedTag(null);

      await loadTags();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const openDeleteConfirmation = (tag) => {
    setActionError(null);
    setActionSuccess(null);
    setConfirmTag(tag);
  };

  const closeConfirmation = useCallback(() => {
    if (actionLoading) return;

    setConfirmTag(null);
  }, [actionLoading]);

  const handleDeleteTag = async () => {
    if (!confirmTag) return;

    setActionLoading(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      await tagApi.deleteTag(confirmTag._id);

      setConfirmTag(null);
      setActionSuccess("Tag deleted successfully.");

      await loadTags();
    } catch (error) {
      setActionError(getErrorMessage(error));
      setConfirmTag(null);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRefresh = () => {
    setActionError(null);
    setActionSuccess(null);
    loadTags();
  };

  return (
    <MainLayout
      title="Tags"
      description="Organize and identify your transactions with custom tags."
    >
      <div className="mx-auto w-full max-w-[1440px] space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-navy-900">
              Manage Tags
            </h2>

            <p className="mt-1 text-sm text-text-secondary">
              Create and manage tags to make your transactions easier to organize.
            </p>
          </div>

          <Button
            type="button"
            onClick={openCreateForm}
          >
            Add tag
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
              Loading tags...
            </p>
          </div>
        ) : !loadError ? (
          <TagList
            tags={tags}
            onEdit={openEditForm}
            onDelete={openDeleteConfirmation}
          />
        ) : null}
      </div>

      <Modal
        isOpen={formOpen}
        onClose={closeForm}
        title={selectedTag ? "Edit tag" : "Create tag"}
        size="md"
        closeOnOverlayClick={!submitting}
        closeOnEscape={!submitting}
      >
        <TagForm
          key={selectedTag?._id || "new-tag"}
          tag={selectedTag}
          onSubmit={handleSaveTag}
          onCancel={closeForm}
          submitting={submitting}
          error={formError}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmTag)}
        onClose={closeConfirmation}
        onConfirm={handleDeleteTag}
        title="Delete tag?"
        message={`Are you sure you want to delete "${confirmTag?.name}"? This will also remove the tag from transactions that use it.`}
        confirmText="Delete tag"
        loading={actionLoading}
      />
    </MainLayout>
  );
}

export default Tags;
