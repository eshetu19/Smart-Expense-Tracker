import { upload } from "@vercel/blob/client";
import apiClient, {
  API_BASE_URL,
  getAccessToken,
} from "./axiosClient";

const USERS_ENDPOINT = "/users";
const USER_SETTINGS_ENDPOINT = "/users/settings";
const FILE_STORAGE_PROVIDER = import.meta.env.VITE_FILE_STORAGE_PROVIDER || "local";

const getResponseData = (response) => response.data.data;

const getResponse = async (method, url, data, config = {}) => {
  const response = await apiClient[method](url, data, config);
  return getResponseData(response);
};

const getProfile = async (config = {}) => {
  const response = await apiClient.get(`${USERS_ENDPOINT}/profile`, config);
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

const uploadProfilePicture = async (imageFile, userId, config = {}) => {
  if (FILE_STORAGE_PROVIDER === "blob") {
    const accessToken = getAccessToken();
    if (!accessToken) throw new Error("Your session has expired. Please log in again.");
    if (!userId) throw new Error("Unable to identify the current user.");

    const extensions = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };
    const extension = extensions[imageFile.type];
    if (!extension) throw new Error("Unsupported profile picture type.");

    const blob = await upload(
      `profile-pictures/${userId}/${crypto.randomUUID()}.${extension}`,
      imageFile,
      {
        access: "public",
        handleUploadUrl: `${API_BASE_URL}/uploads/blob/public`,
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        clientPayload: JSON.stringify({
          purpose: "profilePicture",
          originalFileName: imageFile.name,
          mimeType: imageFile.type,
        }),
      }
    );

    const response = await apiClient.put(
      `${USERS_ENDPOINT}/profile-picture/blob`,
      { url: blob.url },
      config
    );

    return getResponseData(response);
  }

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
  const response = await apiClient.delete(`${USERS_ENDPOINT}/account`, config);
  return getResponseData(response);
};

const getSettings = async (config = {}) => {
  const response = await apiClient.get(USER_SETTINGS_ENDPOINT, config);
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
