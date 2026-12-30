
import {
  Download,
  FileText,
  Trash2,
  Clock3,
  CheckCircle2,
  XCircle,
  LoaderCircle,
} from "lucide-react";
import Card from "../common/Card";
import Button from "../common/Button";
import EmptyState from "../common/EmptyState";
import Loader from "../common/Loader";

const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    icon: Clock3,
    className: "bg-amber-50 text-amber-700",
  },
  PROCESSING: {
    label: "Processing",
    icon: LoaderCircle,
    className: "bg-blue-50 text-blue-700",
  },
  COMPLETED: {
    label: "Completed",
    icon: CheckCircle2,
    className: "bg-emerald-50 text-emerald-700",
  },
  FAILED: {
    label: "Failed",
    icon: XCircle,
    className: "bg-red-50 text-red-700",
  },
};

const REPORT_TYPE_LABELS = {
  CATEGORY_BREAKDOWN: "Category Breakdown",
  MONTHLY_SUMMARY: "Monthly Summary",
  CASH_FLOW: "Cash Flow",
};

const formatDate = (dateValue) => {
  if (!dateValue) return "—";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
};

function ReportHistory({
  reports = [],
  pagination = null,
  loading = false,
  error = null,
  deletingId = null,
  downloadingId = null,
  onRetry,
  onDownload,
  onDelete,
  onPageChange,
}) {
  const items = Array.isArray(reports) ? reports : [];
  const currentPage = pagination?.page || 1;
  const totalPages = pagination?.totalPages || 1;
  const totalReports = pagination?.total || items.length;

  if (loading && items.length === 0) {
    return (
      <Card>
        <Loader label="Loading report history..." />
      </Card>
    );
  }

  return (
    <Card className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">
            Report History
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            View and manage your generated reports.
          </p>
        </div>

        <span className="text-sm text-text-secondary">
          {totalReports} {totalReports === 1 ? "report" : "reports"}
        </span>
      </div>

      {error && (
        <div
          className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
          role="alert"
        >
          <p className="text-sm text-red-700">{error}</p>
          {onRetry && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onRetry}
            >
              Retry
            </Button>
          )}
        </div>
      )}

      {loading && items.length > 0 && (
        <Loader size="sm" label="Refreshing report history..." />
      )}

      {!loading && items.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No reports generated yet"
          description="Generate a PDF or CSV report and it will appear here."
        />
      ) : (
        <>
          <div className="space-y-3">
            {items.map((report) => {
              const reportId = report._id || report.id;
              const status = STATUS_CONFIG[report.status] || {
                label: report.status || "Unknown",
                icon: Clock3,
                className: "bg-surface-secondary text-text-secondary",
              };
              const StatusIcon = status.icon;
              const isCompleted = report.status === "COMPLETED";
              const isDeleting = deletingId === reportId;
              const isDownloading = downloadingId === reportId;

              return (
                <article
                  key={reportId}
                  className="flex flex-col gap-4 rounded-lg border border-border-default p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-text-secondary">
                      <FileText size={21} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="break-words text-sm font-semibold text-text-primary">
                        {REPORT_TYPE_LABELS[report.reportType] ||
                          report.reportType ||
                          "Report"}
                      </h3>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary">
                        <span>
                          {report.exportFormat || "Unknown format"}
                        </span>
                        <span>{formatDate(report.createdAt)}</span>
                      </div>

                      <div className="mt-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}
                        >
                          <StatusIcon
                            size={13}
                            className={
                              report.status === "PROCESSING"
                                ? "animate-spin"
                                : ""
                            }
                          />
                          {status.label}
                        </span>
                      </div>

                      {report.status === "FAILED" && (
                        <p className="mt-2 text-xs text-red-600">
                          Report generation failed. You can delete this record
                          and generate another report.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                    {isCompleted && (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        loading={isDownloading}
                        disabled={isDownloading || isDeleting}
                        onClick={() => onDownload?.(report)}
                      >
                        <Download size={15} />
                        Download
                      </Button>
                    )}

                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      loading={isDeleting}
                      disabled={isDeleting || isDownloading}
                      onClick={() => onDelete?.(report)}
                    >
                      <Trash2 size={15} />
                      Delete
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>

          {pagination && totalPages > 1 && (
            <div className="flex flex-col gap-3 border-t border-border-default pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-text-secondary">
                Page {currentPage} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={!pagination.hasPrevPage || loading}
                  onClick={() => onPageChange?.(currentPage - 1)}
                >
                  Previous
                </Button>

                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={!pagination.hasNextPage || loading}
                  onClick={() => onPageChange?.(currentPage + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </Card>
  );
}

export default ReportHistory;
