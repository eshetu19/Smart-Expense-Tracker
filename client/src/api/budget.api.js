
import apiClient from "./axiosClient";

const BUDGETS_ENDPOINT = "/budgets";

const getResponseData = (response) => response.data.data;

const getBudgets = async (params = {}, config = {}) => {
  const response = await apiClient.get(BUDGETS_ENDPOINT, {
    ...config,
    params: {
      ...config.params,
      ...params,
    },
  });

  return getResponseData(response);
};

const getActiveBudgets = async (config = {}) => {
  const response = await apiClient.get(
    `${BUDGETS_ENDPOINT}/active`,
    config
  );

  return getResponseData(response);
};

const getBudgetById = async (budgetId, config = {}) => {
  const response = await apiClient.get(
    `${BUDGETS_ENDPOINT}/${encodeURIComponent(budgetId)}`,
    config
  );

  return getResponseData(response);
};

const getBudgetProgress = async (budgetId, config = {}) => {
  const response = await apiClient.get(
    `${BUDGETS_ENDPOINT}/${encodeURIComponent(budgetId)}/progress`,
    config
  );

  return getResponseData(response);
};

const createBudget = async (budgetData, config = {}) => {
  const response = await apiClient.post(
    BUDGETS_ENDPOINT,
    budgetData,
    config
  );

  return getResponseData(response);
};

const updateBudget = async (budgetId, budgetData, config = {}) => {
  const response = await apiClient.patch(
    `${BUDGETS_ENDPOINT}/${encodeURIComponent(budgetId)}`,
    budgetData,
    config
  );

  return getResponseData(response);
};

const deactivateBudget = async (budgetId, config = {}) => {
  const response = await apiClient.post(
    `${BUDGETS_ENDPOINT}/${encodeURIComponent(budgetId)}/deactivate`,
    {},
    config
  );

  return getResponseData(response);
};

const deleteBudget = async (budgetId, config = {}) => {
  const response = await apiClient.delete(
    `${BUDGETS_ENDPOINT}/${encodeURIComponent(budgetId)}`,
    config
  );

  return getResponseData(response);
};

const budgetApi = {
  getBudgets,
  getActiveBudgets,
  getBudgetById,
  getBudgetProgress,
  createBudget,
  updateBudget,
  deactivateBudget,
  deleteBudget,
};

export default budgetApi;
