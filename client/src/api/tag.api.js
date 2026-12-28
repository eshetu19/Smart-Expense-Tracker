
import apiClient from "./axiosClient";

const TAGS_ENDPOINT = "/tags";

const getResponseData = (response) => response.data.data;

const getTags = async (config = {}) => {
  const response = await apiClient.get(TAGS_ENDPOINT, config);

  return getResponseData(response);
};

const getTagById = async (tagId, config = {}) => {
  const response = await apiClient.get(
    `${TAGS_ENDPOINT}/${encodeURIComponent(tagId)}`,
    config
  );

  return getResponseData(response);
};

const createTag = async (tagData, config = {}) => {
  const response = await apiClient.post(
    TAGS_ENDPOINT,
    tagData,
    config
  );

  return getResponseData(response);
};

const updateTag = async (tagId, tagData, config = {}) => {
  const response = await apiClient.patch(
    `${TAGS_ENDPOINT}/${encodeURIComponent(tagId)}`,
    tagData,
    config
  );

  return getResponseData(response);
};

const deleteTag = async (tagId, config = {}) => {
  const response = await apiClient.delete(
    `${TAGS_ENDPOINT}/${encodeURIComponent(tagId)}`,
    config
  );

  return getResponseData(response);
};

const tagApi = {
  getTags,
  getTagById,
  createTag,
  updateTag,
  deleteTag,
};

export default tagApi;
