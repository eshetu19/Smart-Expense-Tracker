
import apiClient from "./axiosClient";

const SAVINGS_GOALS_ENDPOINT = "/savings-goals";
const CONTRIBUTIONS_ENDPOINT = "/contributions";

const getResponseData = (response) => response.data.data;

const getSavingsGoals = async (params = {}, config = {}) => {
  const response = await apiClient.get(SAVINGS_GOALS_ENDPOINT, {
    ...config,
    params: {
      ...config.params,
      ...params,
    },
  });

  return getResponseData(response);
};

const getSavingsGoalById = async (goalId, config = {}) => {
  const response = await apiClient.get(
    `${SAVINGS_GOALS_ENDPOINT}/${encodeURIComponent(goalId)}`,
    config
  );

  return getResponseData(response);
};

const createSavingsGoal = async (goalData, config = {}) => {
  const response = await apiClient.post(
    SAVINGS_GOALS_ENDPOINT,
    goalData,
    config
  );

  return getResponseData(response);
};

const updateSavingsGoal = async (goalId, goalData, config = {}) => {
  const response = await apiClient.patch(
    `${SAVINGS_GOALS_ENDPOINT}/${encodeURIComponent(goalId)}`,
    goalData,
    config
  );

  return getResponseData(response);
};

const changeSavingsGoalStatus = async (
  goalId,
  status,
  config = {}
) => {
  const response = await apiClient.patch(
    `${SAVINGS_GOALS_ENDPOINT}/${encodeURIComponent(goalId)}/status`,
    { status },
    config
  );

  return getResponseData(response);
};

const deleteSavingsGoal = async (goalId, config = {}) => {
  const response = await apiClient.delete(
    `${SAVINGS_GOALS_ENDPOINT}/${encodeURIComponent(goalId)}`,
    config
  );

  return getResponseData(response);
};

const getSavingsGoalContributions = async (
  goalId,
  config = {}
) => {
  const response = await apiClient.get(
    `${SAVINGS_GOALS_ENDPOINT}/${encodeURIComponent(goalId)}/contributions`,
    config
  );

  return getResponseData(response);
};

const createSavingsContribution = async (
  contributionData,
  config = {}
) => {
  const response = await apiClient.post(
    CONTRIBUTIONS_ENDPOINT,
    contributionData,
    config
  );

  return getResponseData(response);
};

const getSavingsContributionById = async (
  contributionId,
  config = {}
) => {
  const response = await apiClient.get(
    `${CONTRIBUTIONS_ENDPOINT}/${encodeURIComponent(contributionId)}`,
    config
  );

  return getResponseData(response);
};

const getSavingsContributionByTransaction = async (
  transactionId,
  config = {}
) => {
  const response = await apiClient.get(
    `${CONTRIBUTIONS_ENDPOINT}/by-transaction/${encodeURIComponent(transactionId)}`,
    config
  );

  return getResponseData(response);
};

const deleteSavingsContribution = async (
  contributionId,
  config = {}
) => {
  const response = await apiClient.delete(
    `${CONTRIBUTIONS_ENDPOINT}/${encodeURIComponent(contributionId)}`,
    config
  );

  return getResponseData(response);
};

const savingsGoalApi = {
  getSavingsGoals,
  getSavingsGoalById,
  createSavingsGoal,
  updateSavingsGoal,
  changeSavingsGoalStatus,
  deleteSavingsGoal,
  getSavingsGoalContributions,
  createSavingsContribution,
  getSavingsContributionById,
  getSavingsContributionByTransaction,
  deleteSavingsContribution,
};

export default savingsGoalApi;
