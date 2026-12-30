
import { useState } from "react";
import { Download, FileText } from "lucide-react";
import Card from "../common/Card";
import Select from "../common/Select";
import Button from "../common/Button";

const reportTypeOptions = [
  { value: "CATEGORY_BREAKDOWN", label: "Category Breakdown" },
  { value: "MONTHLY_SUMMARY", label: "Monthly Summary" },
  { value: "CASH_FLOW", label: "Cash Flow" },
];

const formatOptions = [
  { value: "PDF", label: "PDF Document" },
  { value: "CSV", label: "CSV Spreadsheet" },
];

function ReportExportForm({
  startDate,
  endDate,
  transactionType,
  onGenerate,
  loading = false,
}) {
  const [reportType, setReportType] = useState("MONTHLY_SUMMARY");
  const [exportFormat, setExportFormat] = useState("PDF");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!startDate || !endDate) {
      setError("Select a valid report date range first.");
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      setError("The end date must be on or after the start date.");
      return;
    }

    onGenerate({
      reportType,
      exportFormat,
      filters: {
        startDate,
        endDate,
        ...(reportType === "CATEGORY_BREAKDOWN" && transactionType
          ? { transactionType }
          : {}),
      },
    });
  };

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy-900">
            <FileText size={20} />
          </div>

          <div>
            <h2 className="text-base font-semibold text-text-primary">
              Export Report
            </h2>
            <p className="text-sm text-text-secondary">
              Generate a downloadable report using your selected date range.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Report type"
            value={reportType}
            onChange={(event) => setReportType(event.target.value)}
            options={reportTypeOptions}
            disabled={loading}
          />

          <Select
            label="File format"
            value={exportFormat}
            onChange={(event) => setExportFormat(event.target.value)}
            options={formatOptions}
            disabled={loading}
          />
        </div>

        <div className="rounded-lg bg-surface-secondary p-4">
          <p className="text-sm font-medium text-text-primary">
            Selected date range
          </p>
          <p className="mt-1 text-sm text-text-secondary">
            {startDate || "Not selected"} — {endDate || "Not selected"}
          </p>
          {reportType === "CATEGORY_BREAKDOWN" && transactionType && (
            <p className="mt-1 text-xs text-text-secondary">
              Transaction type: {transactionType}
            </p>
          )}
        </div>

        {error && (
          <p className="text-sm text-expense" role="alert">
            {error}
          </p>
        )}

        <div className="flex justify-end">
          <Button
            type="submit"
            loading={loading}
            disabled={!startDate || !endDate}
            className="w-full sm:w-auto"
          >
            <Download size={17} />
            Generate Report
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default ReportExportForm;
