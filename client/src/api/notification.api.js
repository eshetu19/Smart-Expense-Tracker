
import apiClient from "./axiosClient";

const NOTIFICATIONS_ENDPOINT = "/notifications";

const getResponseData = (response) => response.data.data;

const getNotifications = async (params = {}, config = {}) => {
  const response = await apiClient.get(NOTIFICATIONS_ENDPOINT, {
    ...config,
    params: {
      ...config.params,
      ...params,
    },
  });

  return getResponseData(response);
};

const getUnreadNotifications = async (params = {}, config = {}) => {
  const response = await apiClient.get(
    `${NOTIFICATIONS_ENDPOINT}/unread`,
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

const getUnreadNotificationCount = async (config = {}) => {
  const response = await apiClient.get(
    `${NOTIFICATIONS_ENDPOINT}/unread-count`,
    config
  );

  return getResponseData(response);
};

const getNotificationById = async (notificationId, config = {}) => {
  const response = await apiClient.get(
    `${NOTIFICATIONS_ENDPOINT}/${encodeURIComponent(notificationId)}`,
    config
  );

  return getResponseData(response);
};

const markNotificationAsRead = async (
  notificationId,
  config = {}
) => {
  const response = await apiClient.patch(
    `${NOTIFICATIONS_ENDPOINT}/${encodeURIComponent(notificationId)}/read`,
    {},
    config
  );

  return getResponseData(response);
};

const markAllNotificationsAsRead = async (config = {}) => {
  const response = await apiClient.patch(
    `${NOTIFICATIONS_ENDPOINT}/read-all`,
    {},
    config
  );

  return getResponseData(response);
};

const deleteNotification = async (notificationId, config = {}) => {
  const response = await apiClient.delete(
    `${NOTIFICATIONS_ENDPOINT}/${encodeURIComponent(notificationId)}`,
    config
  );

  return getResponseData(response);
};

const deleteReadNotifications = async (config = {}) => {
  const response = await apiClient.delete(
    `${NOTIFICATIONS_ENDPOINT}/read`,
    config
  );

  return getResponseData(response);
};

const deleteAllNotifications = async (config = {}) => {
  const response = await apiClient.delete(
    NOTIFICATIONS_ENDPOINT,
    config
  );

  return getResponseData(response);
};

const notificationApi = {
  getNotifications,
  getUnreadNotifications,
  getUnreadNotificationCount,
  getNotificationById,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteReadNotifications,
  deleteAllNotifications,
};

export default notificationApi;
