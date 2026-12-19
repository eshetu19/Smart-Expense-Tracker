
import apiClient from "./axiosClient";

const REPORTS_ENDPOINT = "/reports";
const ACCOUNTS_ENDPOINT = "/accounts";

const getResponseData = (response) => response.data.data;

const getDashboardSummary = async (config = {}) => {
  const response = await apiClient.get(
    `${REPORTS_ENDPOINT}/dashboard`,
    config
  );

  return getResponseData(response);
};

const getMonthlySummary = async (months = 6, config = {}) => {
  const response = await apiClient.get(
    `${REPORTS_ENDPOINT}/monthly-summary`,
    {
      ...config,
      params: {
        ...config.params,
        months,
      },
    }
  );

  return getResponseData(response);
};

const getCategoryBreakdown = async (
  { startDate, endDate, transactionType = "EXPENSE" },
  config = {}
) => {
  const response = await apiClient.get(
    `${REPORTS_ENDPOINT}/category-breakdown`,
    {
      ...config,
      params: {
        ...config.params,
        startDate,
        endDate,
        transactionType,
      },
    }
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

const getAccounts = async (config = {}) => {
  const response = await apiClient.get(
    ACCOUNTS_ENDPOINT,
    {
      ...config,
      params: {
        ...config.params,
        includeInactive: false,
      },
    }
  );

  return getResponseData(response);
};

const dashboardApi = {
  getDashboardSummary,
  getMonthlySummary,
  getCategoryBreakdown,
  getBudgetPerformance,
  getSavingsProgress,
  getAccounts,
};

export default dashboardApi;
