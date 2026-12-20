
import apiClient from "./axiosClient";

const USERS_ENDPOINT = "/users";

const getResponseData = (response) => response.data.data;

const getProfile = async (config = {}) => {
  const response = await apiClient.get(
    `${USERS_ENDPOINT}/profile`,
    config
  );

  return getResponseData(response);
};

const updateProfile = async (profileData, config = {}) => {
  const response = await apiClient.patch(
    `${USERS_ENDPOINT}/profile`,
    profileData,
    config
  );

  return getResponseData(response);
};

const changePassword = async (passwordData, config = {}) => {
  const response = await apiClient.patch(
    `${USERS_ENDPOINT}/password`,
    passwordData,
    config
  );

  return getResponseData(response);
};

const userApi = {
  getProfile,
  updateProfile,
  changePassword,
};

export default userApi;
