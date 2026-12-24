
import apiClient, {
  clearAccessToken,
  refreshAccessToken,
  setAccessToken,
} from "./axiosClient";

const AUTH_ENDPOINT = "/auth";

const getResponseData = (response) => response.data.data;


const register = async (userData, config = {}) => {
  const response = await apiClient.post(
    `${AUTH_ENDPOINT}/register`,
    userData,
    config
  );

  const data = getResponseData(response);

  setAccessToken(data.accessToken);

  return {
    ...data,
    message: response.data.message,
  };
};


const login = async (credentials, config = {}) => {
  const response = await apiClient.post(
    `${AUTH_ENDPOINT}/login`,
    credentials,
    config
  );

  const data = getResponseData(response);

  setAccessToken(data.accessToken);

  return data;
};

const logout = async (config = {}) => {
  const response = await apiClient.post(
    `${AUTH_ENDPOINT}/logout`,
    {},
    config
  );

  clearAccessToken();

  return getResponseData(response);
};

const logoutAll = async (config = {}) => {
  const response = await apiClient.post(
    `${AUTH_ENDPOINT}/logout-all`,
    {},
    config
  );

  clearAccessToken();

  return getResponseData(response);
};

const forgotPassword = async (email, config = {}) => {
  const response = await apiClient.post(
    `${AUTH_ENDPOINT}/forgot-password`,
    { email },
    config
  );

  return getResponseData(response);
};

const resetPassword = async (token, newPassword, config = {}) => {
  const response = await apiClient.post(
    `${AUTH_ENDPOINT}/reset-password`,
    { token, newPassword },
    config
  );

  clearAccessToken();

  return getResponseData(response);
};

const verifyEmail = async (token, config = {}) => {
  const response = await apiClient.post(
    `${AUTH_ENDPOINT}/verify-email`,
    { token },
    config
  );

  return getResponseData(response);
};

const resendVerificationEmail = async (config = {}) => {
  const response = await apiClient.post(
    `${AUTH_ENDPOINT}/resend-verification-email`,
    {},
    config
  );

  return getResponseData(response);
};

const authApi = {
  register,
  login,
  refreshAccessToken,
  logout,
  logoutAll,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerificationEmail,
};

export default authApi;
