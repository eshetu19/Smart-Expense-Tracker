
import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  File,
  FileImage,
  FileText,
  Paperclip,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import transactionApi from "../../api/transaction.api";
import Button from "../common/Button";
import Card from "../common/Card";
import ConfirmDialog from "../common/ConfirmDialog";
import Loader from "../common/Loader";

const MAX_FILES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

function formatFileSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleDateString();
}

function getErrorMessage(error, fallback) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
}

function getFileIcon(mimeType) {
  if (mimeType === "application/pdf") return FileText;

  if (mimeType?.startsWith("image/")) return FileImage;

  return File;
}

function AttachmentUpload({
  transactionId,
  disabled = false,
  onAttachmentsChange,
  className = "",
}) {
  const fileInputRef = useRef(null);

  const [attachments, setAttachments] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [attachmentToDelete, setAttachmentToDelete] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadAttachments() {
      setAttachments([]);
      setError("");
      setSuccess("");

      if (!transactionId) {
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const response =
          await transactionApi.getTransactionAttachments(
            transactionId
          );

        if (!active) return;

        setAttachments(response?.attachments || []);
      } catch (requestError) {
        if (!active) return;

        setError(
          getErrorMessage(
            requestError,
            "Unable to load transaction attachments."
          )
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAttachments();

    return () => {
      active = false;
    };
  }, [transactionId]);

  function handleFileSelection(event) {
    const files = Array.from(event.target.files || []);

    setError("");
    setSuccess("");

    if (!files.length) return;

    const availableSlots =
      MAX_FILES - attachments.length - selectedFiles.length;

    if (availableSlots <= 0) {
      setError(
        `You can attach a maximum of ${MAX_FILES} files per transaction.`
      );
      event.target.value = "";
      return;
    }

    const acceptedFiles = [];
    const rejectedMessages = [];

    files.forEach((file) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        rejectedMessages.push(
          `${file.name}: unsupported file type.`
        );
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        rejectedMessages.push(
          `${file.name}: file exceeds the 5 MB limit.`
        );
        return;
      }

      if (
        attachments.length +
          selectedFiles.length +
          acceptedFiles.length >=
        MAX_FILES
      ) {
        rejectedMessages.push(
          `${file.name}: attachment limit reached.`
        );
        return;
      }

      acceptedFiles.push(file);
    });

    if (acceptedFiles.length) {
      setSelectedFiles((current) => [
        ...current,
        ...acceptedFiles,
      ]);
    }

    if (rejectedMessages.length) {
      setError(rejectedMessages.join(" "));
    }

    event.target.value = "";
  }

  function removeSelectedFile(index) {
    setSelectedFiles((current) =>
      current.filter((_, fileIndex) => fileIndex !== index)
    );

    setError("");
  }

  async function handleUpload() {
    if (!transactionId || !selectedFiles.length || uploading) {
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const response = await transactionApi.uploadAttachments(
        transactionId,
        selectedFiles
      );

      const uploadedAttachments = response?.attachments || [];

      setAttachments((current) => [
        ...current,
        ...uploadedAttachments,
      ]);

      setSelectedFiles([]);
      setSuccess(
        `${uploadedAttachments.length} attachment(s) uploaded successfully.`
      );

      onAttachmentsChange?.([
        ...attachments,
        ...uploadedAttachments,
      ]);
    } catch (uploadError) {
      setError(
        getErrorMessage(
          uploadError,
          "Unable to upload attachments. Please try again."
        )
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDownload(attachment) {
    if (!transactionId || downloadingId) return;

    setDownloadingId(attachment._id);
    setError("");

    try {
      const response = await transactionApi.downloadAttachment(
        transactionId,
        attachment._id
      );

      const blobUrl = window.URL.createObjectURL(
        response.data
      );

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download =
        attachment.originalFileName || "attachment";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(blobUrl);
    } catch (downloadError) {
      setError(
        getErrorMessage(
          downloadError,
          "Unable to download this attachment."
        )
      );
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleDelete() {
    if (!transactionId || !attachmentToDelete || deleting) {
      return;
    }

    setDeleting(true);
    setError("");

    try {
      await transactionApi.deleteAttachment(
        transactionId,
        attachmentToDelete._id
      );

      const updatedAttachments = attachments.filter(
        (attachment) =>
          attachment._id !== attachmentToDelete._id
      );

      setAttachments(updatedAttachments);
      setAttachmentToDelete(null);
      setSuccess("Attachment deleted successfully.");

      onAttachmentsChange?.(updatedAttachments);
    } catch (deleteError) {
      setError(
        getErrorMessage(
          deleteError,
          "Unable to delete this attachment."
        )
      );
    } finally {
      setDeleting(false);
    }
  }

  const remainingSlots =
    MAX_FILES - attachments.length - selectedFiles.length;

  return (
    <>
      <Card className={className}>
        <div className="space-y-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Paperclip
                  size={18}
                  className="text-navy-900"
                />
                <h3 className="text-base font-semibold text-text-primary">
                  Attachments
                </h3>
                <span className="rounded-full bg-surface-secondary px-2 py-0.5 text-xs font-medium text-text-secondary">
                  {attachments.length + selectedFiles.length}/{MAX_FILES}
                </span>
              </div>

              <p className="mt-1 text-sm text-text-secondary">
                Add receipts, invoices, or supporting documents.
              </p>
            </div>
          </div>

          <div
            className="
              rounded-lg
              border-2
              border-dashed
              border-border-default
              bg-canvas
              px-4
              py-6
              text-center
              transition-colors
              hover:border-navy-900/40
            "
          >
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-surface text-navy-900">
              <Upload size={20} />
            </div>

            <p className="mt-3 text-sm font-medium text-text-primary">
              Select files to attach
            </p>

            <p className="mt-1 text-xs text-text-secondary">
              JPEG, PNG, WebP, or PDF. Maximum 5 MB per file.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              onChange={handleFileSelection}
              disabled={disabled || uploading || remainingSlots <= 0}
              className="hidden"
              aria-label="Select transaction attachments"
            />

            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="mt-4"
              disabled={
                disabled ||
                uploading ||
                remainingSlots <= 0
              }
              onClick={() => fileInputRef.current?.click()}
            >
              <Paperclip size={15} />
              Choose files
            </Button>

            <p className="mt-2 text-xs text-text-secondary">
              {remainingSlots} attachment slot(s) remaining
            </p>
          </div>

          {selectedFiles.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-text-primary">
                Files ready to upload
              </h4>

              <div className="space-y-2">
                {selectedFiles.map((file, index) => {
                  const Icon = getFileIcon(file.type);

                  return (
                    <div
                      key={`${file.name}-${file.lastModified}-${index}`}
                      className="
                        flex
                        min-w-0
                        items-center
                        gap-3
                        rounded-lg
                        border
                        border-border-default
                        bg-surface
                        p-3
                      "
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-default bg-surface-secondary text-text-secondary">
                        <Icon size={18} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-text-primary">
                          {file.name}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {formatFileSize(file.size)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeSelectedFile(index)}
                        disabled={disabled || uploading}
                        aria-label={`Remove ${file.name}`}
                        className="rounded-default p-2 text-text-secondary transition-colors hover:bg-expense-subtle hover:text-expense-text disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <X size={17} />
                      </button>
                    </div>
                  );
                })}
              </div>

              {!transactionId && (
                <p className="text-xs text-warning-text">
                  Save the transaction before uploading these files.
                </p>
              )}

              <Button
                type="button"
                onClick={handleUpload}
                loading={uploading}
                disabled={
                  disabled ||
                  !transactionId ||
                  selectedFiles.length === 0
                }
                className="w-full sm:w-auto"
              >
                <Upload size={16} />
                Upload {selectedFiles.length} file(s)
              </Button>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-text-primary">
                Uploaded files
              </h4>

              {attachments.length > 0 && (
                <span className="text-xs text-text-secondary">
                  {attachments.length} file(s)
                </span>
              )}
            </div>

            {loading ? (
              <Loader
                size="md"
                label="Loading attachments..."
                className="py-6"
              />
            ) : attachments.length === 0 ? (
              <div className="rounded-lg border border-border-default bg-surface-secondary/50 px-4 py-6 text-center">
                <Paperclip
                  size={22}
                  className="mx-auto text-text-tertiary"
                />
                <p className="mt-2 text-sm text-text-secondary">
                  No attachments uploaded yet.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {attachments.map((attachment) => {
                  const Icon = getFileIcon(
                    attachment.mimeType
                  );

                  return (
                    <div
                      key={attachment._id}
                      className="
                        flex
                        min-w-0
                        items-center
                        gap-3
                        rounded-lg
                        border
                        border-border-default
                        bg-surface
                        p-3
                      "
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-default bg-surface-secondary text-navy-900">
                        <Icon size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p
                          className="truncate text-sm font-medium text-text-primary"
                          title={attachment.originalFileName}
                        >
                          {attachment.originalFileName}
                        </p>

                        <p className="mt-0.5 text-xs text-text-secondary">
                          {formatFileSize(attachment.fileSize)}
                          {attachment.createdAt
                            ? ` · ${formatDate(attachment.createdAt)}`
                            : ""}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            handleDownload(attachment)
                          }
                          disabled={
                            disabled ||
                            downloadingId !== null
                          }
                          aria-label={`Download ${attachment.originalFileName}`}
                          title="Download"
                          className="rounded-default p-2 text-text-secondary transition-colors hover:bg-surface-secondary hover:text-navy-900 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {downloadingId === attachment._id ? (
                            <span className="block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                          ) : (
                            <Download size={17} />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setAttachmentToDelete(attachment)
                          }
                          disabled={disabled || deleting}
                          aria-label={`Delete ${attachment.originalFileName}`}
                          title="Delete"
                          className="rounded-default p-2 text-text-secondary transition-colors hover:bg-expense-subtle hover:text-expense-text disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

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

          {success && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg border border-income/20 bg-income-subtle p-3 text-sm text-income-text"
            >
              <CheckCircle2
                size={17}
                className="mt-0.5 shrink-0"
              />
              <p>{success}</p>
            </div>
          )}
        </div>
      </Card>

      <ConfirmDialog
        isOpen={Boolean(attachmentToDelete)}
        onClose={() => {
          if (!deleting) setAttachmentToDelete(null);
        }}
        onConfirm={handleDelete}
        title="Delete attachment?"
        message={`Are you sure you want to delete "${attachmentToDelete?.originalFileName || "this attachment"}"? This action cannot be undone.`}
        confirmText="Delete attachment"
        loading={deleting}
        variant="danger"
      />
    </>
  );
}

export default AttachmentUpload;
