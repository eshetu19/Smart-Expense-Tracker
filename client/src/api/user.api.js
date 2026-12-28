
import apiClient from "./axiosClient";

const USERS_ENDPOINT = "/users";
const USER_SETTINGS_ENDPOINT = "/users/settings";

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

const uploadProfilePicture = async (imageFile, config = {}) => {
  const formData = new FormData();
  formData.append("profileImage", imageFile);

  const response = await apiClient.put(
    `${USERS_ENDPOINT}/profile-picture`,
    formData,
    config
  );

  return getResponseData(response);
};

const deactivateAccount = async (config = {}) => {
  const response = await apiClient.delete(
    `${USERS_ENDPOINT}/account`,
    config
  );

  return getResponseData(response);
};

const getSettings = async (config = {}) => {
  const response = await apiClient.get(
    USER_SETTINGS_ENDPOINT,
    config
  );

  return getResponseData(response);
};

const updateSettings = async (settingsData, config = {}) => {
  const response = await apiClient.patch(
    USER_SETTINGS_ENDPOINT,
    settingsData,
    config
  );

  return getResponseData(response);
};

const resetSettings = async (config = {}) => {
  const response = await apiClient.post(
    `${USER_SETTINGS_ENDPOINT}/reset`,
    {},
    config
  );

  return getResponseData(response);
};

const userApi = {
  getProfile,
  updateProfile,
  changePassword,
  uploadProfilePicture,
  deactivateAccount,
  getSettings,
  updateSettings,
  resetSettings,
};

export default userApi;
