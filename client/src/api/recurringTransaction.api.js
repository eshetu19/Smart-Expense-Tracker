
import apiClient from "./axiosClient";

const RECURRING_TRANSACTIONS_ENDPOINT = "/recurring-transactions";

const getResponseData = (response) => response.data.data;

const getRecurringTransactions = async (params = {}, config = {}) => {
  const response = await apiClient.get(
    RECURRING_TRANSACTIONS_ENDPOINT,
    {
      ...config,
      params: {
        ...config.params,
        ...params,
      },
    }
  );

  return getResponseData(response);
};

const getRecurringTransactionById = async (
  recurringTransactionId,
  config = {}
) => {
  const response = await apiClient.get(
    `${RECURRING_TRANSACTIONS_ENDPOINT}/${encodeURIComponent(recurringTransactionId)}`,
    config
  );

  return getResponseData(response);
};

const createRecurringTransaction = async (
  recurringTransactionData,
  config = {}
) => {
  const response = await apiClient.post(
    RECURRING_TRANSACTIONS_ENDPOINT,
    recurringTransactionData,
    config
  );

  return getResponseData(response);
};

const updateRecurringTransaction = async (
  recurringTransactionId,
  recurringTransactionData,
  config = {}
) => {
  const response = await apiClient.patch(
    `${RECURRING_TRANSACTIONS_ENDPOINT}/${encodeURIComponent(recurringTransactionId)}`,
    recurringTransactionData,
    config
  );

  return getResponseData(response);
};

const pauseRecurringTransaction = async (
  recurringTransactionId,
  config = {}
) => {
  const response = await apiClient.post(
    `${RECURRING_TRANSACTIONS_ENDPOINT}/${encodeURIComponent(recurringTransactionId)}/pause`,
    {},
    config
  );

  return getResponseData(response);
};

const resumeRecurringTransaction = async (
  recurringTransactionId,
  config = {}
) => {
  const response = await apiClient.post(
    `${RECURRING_TRANSACTIONS_ENDPOINT}/${encodeURIComponent(recurringTransactionId)}/resume`,
    {},
    config
  );

  return getResponseData(response);
};

const deleteRecurringTransaction = async (
  recurringTransactionId,
  config = {}
) => {
  const response = await apiClient.delete(
    `${RECURRING_TRANSACTIONS_ENDPOINT}/${encodeURIComponent(recurringTransactionId)}`,
    config
  );

  return getResponseData(response);
};

const recurringTransactionApi = {
  getRecurringTransactions,
  getRecurringTransactionById,
  createRecurringTransaction,
  updateRecurringTransaction,
  pauseRecurringTransaction,
  resumeRecurringTransaction,
  deleteRecurringTransaction,
};

export default recurringTransactionApi;
