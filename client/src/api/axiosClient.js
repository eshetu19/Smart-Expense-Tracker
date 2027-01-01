import axios from "axios";

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? "/api/v1" : "http://localhost:5000/api/v1")
).replace(/\/+$/, "");

const REQUEST_TIMEOUT = 15000;

let accessToken = null;
let refreshPromise = null;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
});

export const setAccessToken = (token) => {
  if (typeof token !== "string" || !token.trim()) {
    throw new TypeError("A valid access token is required.");
  }

  accessToken = token;
};

export const clearAccessToken = () => {
  accessToken = null;
};

export const getAccessToken = () => accessToken;

const notifySessionExpired = () => {
  clearAccessToken();

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth:session-expired"));
  }
};

export const refreshAccessToken = async () => {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = axios
    .post(
      \`\${API_BASE_URL}/auth/refresh\`,
      {},
      {
        timeout: REQUEST_TIMEOUT,
        withCredentials: true,
        headers: {
          Accept: "application/json",
        },
      }
    )
    .then((response) => {
      const newAccessToken = response.data?.data?.accessToken;

      if (
        typeof newAccessToken !== "string" ||
        !newAccessToken.trim()
      ) {
        throw new Error("The refresh response did not contain a valid access token.");
      }

      setAccessToken(newAccessToken);

      return newAccessToken;
    })
    .catch((error) => {
      notifySessionExpired();
      throw error;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
};

const isAuthenticationRequest = (url = "") => {
  return /\/auth\/(login|register|refresh|logout|logout-all|forgot-password|reset-password|verify-email|resend-verification-email)(?:\?|$)/.test(
    url
  );
};

apiClient.interceptors.request.use(
  (config) => {
    if (accessToken) {
      config.headers.Authorization = \`Bearer \${accessToken}\`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthenticationRequest(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const newAccessToken = await refreshAccessToken();

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = \`Bearer \${newAccessToken}\`;

      return apiClient(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);

export default apiClient;
