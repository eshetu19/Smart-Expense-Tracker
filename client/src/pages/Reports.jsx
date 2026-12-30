
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import MainLayout from "../components/layout/MainLayout";
import Button from "../components/common/Button";
import ReportOverview from "../components/reports/ReportOverview";
import ReportFilters from "../components/reports/ReportFilters";
import ReportCharts from "../components/reports/ReportCharts";
import ReportExportForm from "../components/reports/ReportExportForm";
import ReportHistory from "../components/reports/ReportHistory";

import reportApi from "../api/report.api";
import { useBalanceVisibility } from "../context/BalanceVisibilityContext";

const getLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getInitialDateRange = () => {
  const now = new Date();

  return {
    startDate: getLocalDateString(
      new Date(now.getFullYear(), now.getMonth(), 1)
    ),
    endDate: getLocalDateString(now),
  };
};

const getErrorMessage = (error) => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.message) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
};

function Reports() {
  const { showBalances } = useBalanceVisibility();

  const initialDates = useMemo(
    () => getInitialDateRange(),
    []
  );

  const [startDate, setStartDate] = useState(
    initialDates.startDate
  );
  const [endDate, setEndDate] = useState(
    initialDates.endDate
  );
  const [transactionType, setTransactionType] = useState("");

  const [overview, setOverview] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState(null);

  const [monthlySummary, setMonthlySummary] = useState(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState(null);
  const [cashFlow, setCashFlow] = useState(null);
  const [chartsLoading, setChartsLoading] = useState(true);
  const [chartsError, setChartsError] = useState(null);

  const [reports, setReports] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [analyticsRefreshKey, setAnalyticsRefreshKey] = useState(0);
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);

  const [generating, setGenerating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  const locale = "en-US";

  const updateHistory = useCallback(async (signal) => {
    setHistoryLoading(true);
    setHistoryError(null);

    try {
      const result = await reportApi.getReports(
        {
          page: currentPage,
          limit: 10,
        },
        { signal }
      );

      if (signal?.aborted) return;

      setReports(
        Array.isArray(result?.items) ? result.items : []
      );
      setPagination(result?.pagination || null);
    } catch (error) {
      if (signal?.aborted || error?.code === "ERR_CANCELED") {
        return;
      }

      setHistoryError(getErrorMessage(error));
    } finally {
      if (!signal?.aborted) {
        setHistoryLoading(false);
      }
    }
  }, [currentPage]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const loadOverview = async () => {
      setOverviewLoading(true);
      setOverviewError(null);

      try {
        const result = await reportApi.getDashboardReport({
          signal,
        });

        if (signal.aborted) return;

        setOverview(result);
      } catch (error) {
        if (signal.aborted || error?.code === "ERR_CANCELED") {
          return;
        }

        setOverviewError(getErrorMessage(error));
      } finally {
        if (!signal.aborted) {
          setOverviewLoading(false);
        }
      }
    };

    const loadAnalytics = async () => {
      setChartsLoading(true);
      setChartsError(null);

      const params = {
        startDate,
        endDate,
      };

      const categoryParams = {
        ...params,
        ...(transactionType
          ? { transactionType }
          : {}),
      };

      const requests = await Promise.allSettled([
        reportApi.getMonthlySummary(
          { months: 6 },
          { signal }
        ),
        reportApi.getCategoryBreakdown(
          categoryParams,
          { signal }
        ),
        reportApi.getCashFlowReport(
          params,
          { signal }
        ),
      ]);

      if (signal.aborted) return;

      const [monthlyResult, categoryResult, cashFlowResult] =
        requests;

      const errors = [];

      if (monthlyResult.status === "fulfilled") {
        setMonthlySummary(monthlyResult.value);
      } else {
        setMonthlySummary(null);
        errors.push(
          `Monthly summary: ${getErrorMessage(monthlyResult.reason)}`
        );
      }

      if (categoryResult.status === "fulfilled") {
        setCategoryBreakdown(categoryResult.value);
      } else {
        setCategoryBreakdown(null);
        errors.push(
          `Category breakdown: ${getErrorMessage(categoryResult.reason)}`
        );
      }

      if (cashFlowResult.status === "fulfilled") {
        setCashFlow(cashFlowResult.value);
      } else {
        setCashFlow(null);
        errors.push(
          `Cash flow: ${getErrorMessage(cashFlowResult.reason)}`
        );
      }

      setChartsError(
        errors.length > 0 ? errors.join(" ") : null
      );
      setChartsLoading(false);
    };

    loadOverview();
    loadAnalytics();

    return () => {
      controller.abort();
    };
  }, [
    startDate,
    endDate,
    transactionType,
    analyticsRefreshKey,
  ]);

  useEffect(() => {
    const controller = new AbortController();

    updateHistory(controller.signal);

    return () => {
      controller.abort();
    };
  }, [updateHistory, historyRefreshKey]);

  const hasActiveReports = reports.some((report) =>
    ["PENDING", "PROCESSING"].includes(report.status)
  );

  useEffect(() => {
    if (!hasActiveReports) return undefined;

    const controller = new AbortController();

    const timeoutId = window.setTimeout(async () => {
      try {
        const result = await reportApi.getReports(
          {
            page: currentPage,
            limit: 10,
          },
          { signal: controller.signal }
        );

        if (controller.signal.aborted) return;

        setReports(
          Array.isArray(result?.items) ? result.items : []
        );
        setPagination(result?.pagination || null);
        setHistoryError(null);
      } catch (error) {
        if (
          controller.signal.aborted ||
          error?.code === "ERR_CANCELED"
        ) {
          return;
        }

        setHistoryError(getErrorMessage(error));
      }
    }, 3000);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [hasActiveReports, reports, currentPage]);

  const handleApplyFilters = useCallback(() => {
    setAnalyticsRefreshKey((current) => current + 1);
  }, []);

  const handleResetFilters = useCallback(() => {
    const dates = getInitialDateRange();

    setStartDate(dates.startDate);
    setEndDate(dates.endDate);
    setTransactionType("");
    setAnalyticsRefreshKey((current) => current + 1);
  }, []);

  const handleGenerateReport = useCallback(async (reportData) => {
    setGenerating(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      await reportApi.createReport(reportData);

      setActionSuccess(
        "Your report has been queued. Its status will update automatically."
      );

      setCurrentPage(1);
      setHistoryRefreshKey((current) => current + 1);
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setGenerating(false);
    }
  }, []);

  const handleDownloadReport = useCallback(async (report) => {
    const reportId = report?._id || report?.id;

    if (!reportId || report.status !== "COMPLETED") {
      return;
    }

    setDownloadingId(reportId);
    setActionError(null);
    setActionSuccess(null);

    try {
      const file = await reportApi.downloadReport(reportId);

      const blob = file instanceof Blob
        ? file
        : new Blob([file]);

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download =
        report.fileName ||
        `financial-report.${report.exportFormat === "CSV" ? "csv" : "pdf"}`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);

      setActionSuccess("Your report download has started.");
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setDownloadingId(null);
    }
  }, []);

  const handleDeleteReport = useCallback(async (report) => {
    const reportId = report?._id || report?.id;

    if (!reportId) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this report? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeletingId(reportId);
    setActionError(null);
    setActionSuccess(null);

    try {
      await reportApi.deleteReport(reportId);

      setActionSuccess("Report deleted successfully.");
      setHistoryRefreshKey((current) => current + 1);
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setDeletingId(null);
    }
  }, []);

  const handlePageChange = useCallback((page) => {
    if (!Number.isInteger(page) || page < 1) return;

    setCurrentPage(page);
  }, []);

  const handleRefresh = useCallback(() => {
    setAnalyticsRefreshKey((current) => current + 1);
    setHistoryRefreshKey((current) => current + 1);
  }, []);

  const selectedCurrency =
    overview?.currencies?.length === 1
      ? overview.currencies[0].currency
      : "ETB";

  return (
    <MainLayout
      title="Analytics"
      description="Analyze your financial performance and export reports."
    >
      <div className="mx-auto w-full max-w-[1440px] space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-navy-900">
              Financial Reports
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Review your financial activity, track cash flow, and generate downloadable reports.
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            onClick={handleRefresh}
          >
            Refresh reports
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

        <ReportOverview
          summary={overview}
          loading={overviewLoading}
          error={overviewError}
          onRetry={handleRefresh}
          showBalances={showBalances}
          locale={locale}
        />

        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-navy-900">
              Financial Analytics
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Filter your transactions to review category performance and cash flow.
            </p>
          </div>

          <ReportFilters
            startDate={startDate}
            endDate={endDate}
            transactionType={transactionType}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            onTransactionTypeChange={setTransactionType}
            onApply={handleApplyFilters}
            onReset={handleResetFilters}
            loading={chartsLoading}
          />

          <ReportCharts
            monthlySummary={monthlySummary}
            categoryBreakdown={categoryBreakdown}
            cashFlow={cashFlow}
            currency={selectedCurrency}
            locale={locale}
            loading={chartsLoading}
            error={chartsError}
          />
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-navy-900">
              Export Reports
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Generate downloadable PDF or CSV reports using your selected date range.
            </p>
          </div>

          <ReportExportForm
            startDate={startDate}
            endDate={endDate}
            transactionType={transactionType}
            onGenerate={handleGenerateReport}
            loading={generating}
          />
        </section>

        <ReportHistory
          reports={reports}
          pagination={pagination}
          loading={historyLoading}
          error={historyError}
          deletingId={deletingId}
          downloadingId={downloadingId}
          onRetry={handleRefresh}
          onDownload={handleDownloadReport}
          onDelete={handleDeleteReport}
          onPageChange={handlePageChange}
        />
      </div>
    </MainLayout>
  );
}

export default Reports;
