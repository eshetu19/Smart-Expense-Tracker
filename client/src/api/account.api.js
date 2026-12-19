
import apiClient from "./axiosClient";

const ACCOUNTS_ENDPOINT = "/accounts";

const getResponseData = (response) => response.data.data;

const getAccounts = async (params = {}, config = {}) => {
  const response = await apiClient.get(ACCOUNTS_ENDPOINT, {
    ...config,
    params: {
      ...config.params,
      ...params,
    },
  });

  return getResponseData(response);
};

const getAccountById = async (accountId, config = {}) => {
  const response = await apiClient.get(
    `${ACCOUNTS_ENDPOINT}/${encodeURIComponent(accountId)}`,
    config
  );

  return getResponseData(response);
};

const createAccount = async (accountData, config = {}) => {
  const response = await apiClient.post(
    ACCOUNTS_ENDPOINT,
    accountData,
    config
  );

  return getResponseData(response);
};

const updateAccount = async (accountId, accountData, config = {}) => {
  const response = await apiClient.patch(
    `${ACCOUNTS_ENDPOINT}/${encodeURIComponent(accountId)}`,
    accountData,
    config
  );

  return getResponseData(response);
};

const deleteAccount = async (accountId, config = {}) => {
  const response = await apiClient.delete(
    `${ACCOUNTS_ENDPOINT}/${encodeURIComponent(accountId)}`,
    config
  );

  return getResponseData(response);
};

const deactivateAccount = async (accountId, config = {}) => {
  const response = await apiClient.post(
    `${ACCOUNTS_ENDPOINT}/${encodeURIComponent(accountId)}/deactivate`,
    {},
    config
  );

  return getResponseData(response);
};

const activateAccount = async (accountId, config = {}) => {
  const response = await apiClient.post(
    `${ACCOUNTS_ENDPOINT}/${encodeURIComponent(accountId)}/activate`,
    {},
    config
  );

  return getResponseData(response);
};

const accountApi = {
  getAccounts,
  getAccountById,
  createAccount,
  updateAccount,
  deleteAccount,
  deactivateAccount,
  activateAccount,
};

export default accountApi;
