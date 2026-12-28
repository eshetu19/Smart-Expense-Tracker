
import apiClient from "./axiosClient";

const REPORTS_ENDPOINT = "/reports";

const getResponseData = (response) => response.data.data;

const buildQueryConfig = (params = {}, config = {}) => ({
  ...config,
  params: {
    ...config.params,
    ...params,
  },
});

const getDashboardReport = async (config = {}) => {
  const response = await apiClient.get(
    `${REPORTS_ENDPOINT}/dashboard`,
    config
  );

  return getResponseData(response);
};

const getIncomeExpenseReport = async (params = {}, config = {}) => {
  const response = await apiClient.get(
    `${REPORTS_ENDPOINT}/income-expense`,
    buildQueryConfig(params, config)
  );

  return getResponseData(response);
};

const getCategoryBreakdown = async (params = {}, config = {}) => {
  const response = await apiClient.get(
    `${REPORTS_ENDPOINT}/category-breakdown`,
    buildQueryConfig(params, config)
  );

  return getResponseData(response);
};

const getAccountSummary = async (
  accountId,
  params = {},
  config = {}
) => {
  const response = await apiClient.get(
    `${REPORTS_ENDPOINT}/account-summary/${encodeURIComponent(accountId)}`,
    buildQueryConfig(params, config)
  );

  return getResponseData(response);
};

const getMonthlySummary = async (params = {}, config = {}) => {
  const response = await apiClient.get(
    `${REPORTS_ENDPOINT}/monthly-summary`,
    buildQueryConfig(params, config)
  );

  return getResponseData(response);
};

const getCashFlowReport = async (params = {}, config = {}) => {
  const response = await apiClient.get(
    `${REPORTS_ENDPOINT}/cash-flow`,
    buildQueryConfig(params, config)
  );

  return getResponseData(response);
};

const getBudgetPerformance = async (config = {}) => {
  const response = await apiClient.get(
    `${REPORTS_ENDPOINT}/budget-performance`,
    config
  );

  return getResponseData(response);
};

const getSavingsProgress = async (config = {}) => {
  const response = await apiClient.get(
    `${REPORTS_ENDPOINT}/savings-progress`,
    config
  );

  return getResponseData(response);
};

const getReports = async (params = {}, config = {}) => {
  const response = await apiClient.get(
    REPORTS_ENDPOINT,
    buildQueryConfig(params, config)
  );

  return getResponseData(response);
};

const createReport = async (reportData, config = {}) => {
  const response = await apiClient.post(
    REPORTS_ENDPOINT,
    reportData,
    config
  );

  return getResponseData(response);
};

const getReportById = async (reportId, config = {}) => {
  const response = await apiClient.get(
    `${REPORTS_ENDPOINT}/${encodeURIComponent(reportId)}`,
    config
  );

  return getResponseData(response);
};

const downloadReport = async (reportId, config = {}) => {
  const response = await apiClient.get(
    `${REPORTS_ENDPOINT}/${encodeURIComponent(reportId)}/download`,
    {
      ...config,
      responseType: "blob",
    }
  );

  return response.data;
};

const deleteReport = async (reportId, config = {}) => {
  const response = await apiClient.delete(
    `${REPORTS_ENDPOINT}/${encodeURIComponent(reportId)}`,
    config
  );

  return getResponseData(response);
};

const reportApi = {
  getDashboardReport,
  getIncomeExpenseReport,
  getCategoryBreakdown,
  getAccountSummary,
  getMonthlySummary,
  getCashFlowReport,
  getBudgetPerformance,
  getSavingsProgress,
  getReports,
  createReport,
  getReportById,
  downloadReport,
  deleteReport,
};

export default reportApi;
