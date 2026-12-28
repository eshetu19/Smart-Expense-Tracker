
import apiClient from "./axiosClient";

const CATEGORIES_ENDPOINT = "/categories";

const getResponseData = (response) => response.data.data;

const getCategories = async (params = {}, config = {}) => {
  const response = await apiClient.get(CATEGORIES_ENDPOINT, {
    ...config,
    params: {
      ...config.params,
      ...params,
    },
  });

  return getResponseData(response);
};

const getCategoryById = async (categoryId, config = {}) => {
  const response = await apiClient.get(
    `${CATEGORIES_ENDPOINT}/${encodeURIComponent(categoryId)}`,
    config
  );

  return getResponseData(response);
};

const createCategory = async (categoryData, config = {}) => {
  const response = await apiClient.post(
    CATEGORIES_ENDPOINT,
    categoryData,
    config
  );

  return getResponseData(response);
};

const updateCategory = async (categoryId, categoryData, config = {}) => {
  const response = await apiClient.patch(
    `${CATEGORIES_ENDPOINT}/${encodeURIComponent(categoryId)}`,
    categoryData,
    config
  );

  return getResponseData(response);
};

const activateCategory = async (categoryId, config = {}) => {
  const response = await apiClient.post(
    `${CATEGORIES_ENDPOINT}/${encodeURIComponent(categoryId)}/activate`,
    {},
    config
  );

  return getResponseData(response);
};

const deactivateCategory = async (categoryId, config = {}) => {
  const response = await apiClient.post(
    `${CATEGORIES_ENDPOINT}/${encodeURIComponent(categoryId)}/deactivate`,
    {},
    config
  );

  return getResponseData(response);
};

const deleteCategory = async (categoryId, config = {}) => {
  const response = await apiClient.delete(
    `${CATEGORIES_ENDPOINT}/${encodeURIComponent(categoryId)}`,
    config
  );

  return getResponseData(response);
};

const categoryApi = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  activateCategory,
  deactivateCategory,
  deleteCategory,
};

export default categoryApi;
