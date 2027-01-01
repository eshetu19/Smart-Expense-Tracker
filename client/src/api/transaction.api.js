import { upload } from "@vercel/blob/client";
import apiClient, {
  API_BASE_URL,
  getAccessToken,
} from "./axiosClient";

const TRANSACTIONS_ENDPOINT = "/transactions";
const FILE_STORAGE_PROVIDER = import.meta.env.VITE_FILE_STORAGE_PROVIDER || "local";

const getResponseData = (response) => response.data.data;

const getTransactions = async (params = {}, config = {}) => {
  const response = await apiClient.get(TRANSACTIONS_ENDPOINT, {
    ...config,
    params: { ...config.params, ...params },
  });
  return getResponseData(response);
};

const getTransactionById = async (transactionId, config = {}) => {
  const response = await apiClient.get(
    `${TRANSACTIONS_ENDPOINT}/${encodeURIComponent(transactionId)}`,
    config
  );
  return getResponseData(response);
};

const createTransaction = async (transactionData, config = {}) => {
  const response = await apiClient.post(
    TRANSACTIONS_ENDPOINT,
    transactionData,
    config
  );
  return getResponseData(response);
};

const updateTransaction = async (transactionId, transactionData, config = {}) => {
  const response = await apiClient.patch(
    `${TRANSACTIONS_ENDPOINT}/${encodeURIComponent(transactionId)}`,
    transactionData,
    config
  );
  return getResponseData(response);
};

const deleteTransaction = async (transactionId, config = {}) => {
  const response = await apiClient.delete(
    `${TRANSACTIONS_ENDPOINT}/${encodeURIComponent(transactionId)}`,
    config
  );
  return getResponseData(response);
};

const getRecentTransactions = async (params = {}, config = {}) => {
  const response = await apiClient.get(`${TRANSACTIONS_ENDPOINT}/recent`, {
    ...config,
    params: { ...config.params, ...params },
  });
  return getResponseData(response);
};

const getTransactionsByAccount = async (accountId, config = {}) => {
  const response = await apiClient.get(
    `${TRANSACTIONS_ENDPOINT}/by-account/${encodeURIComponent(accountId)}`,
    config
  );
  return getResponseData(response);
};

const getTransactionsByCategory = async (categoryId, params = {}, config = {}) => {
  const response = await apiClient.get(
    `${TRANSACTIONS_ENDPOINT}/by-category/${encodeURIComponent(categoryId)}`,
    {
      ...config,
      params: { ...config.params, ...params },
    }
  );
  return getResponseData(response);
};

const getTransactionsByDateRange = async (params, config = {}) => {
  const response = await apiClient.get(
    `${TRANSACTIONS_ENDPOINT}/by-date-range`,
    {
      ...config,
      params: { ...config.params, ...params },
    }
  );
  return getResponseData(response);
};

const uploadAttachments = async (transactionId, files, config = {}) => {
  if (FILE_STORAGE_PROVIDER === "blob") {
    const accessToken = getAccessToken();
    if (!accessToken) throw new Error("Your session has expired. Please log in again.");

    const extensions = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "application/pdf": "pdf",
    };
    const uploadedAttachments = [];

    for (const file of Array.from(files)) {
      const extension = extensions[file.type];
      if (!extension) throw new Error(`Unsupported attachment type: ${file.type}`);

      const blob = await upload(
        `transaction-attachments/${transactionId}/${crypto.randomUUID()}.${extension}`,
        file,
        {
          access: "private",
          handleUploadUrl: `${API_BASE_URL}/uploads/blob/private`,
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          clientPayload: JSON.stringify({
            purpose: "transactionAttachment",
            transactionId,
            originalFileName: file.name,
            mimeType: file.type,
          }),
        }
      );

      const response = await apiClient.post(
        `${TRANSACTIONS_ENDPOINT}/${encodeURIComponent(transactionId)}/attachments/blob`,
        {
          url: blob.url,
          originalFileName: file.name,
        },
        config
      );

      uploadedAttachments.push(response.data.data.attachment);
    }

    return { attachments: uploadedAttachments };
  }

  const formData = new FormData();
  Array.from(files).forEach((file) => formData.append("attachments", file));

  const response = await apiClient.post(
    `${TRANSACTIONS_ENDPOINT}/${encodeURIComponent(transactionId)}/attachments`,
    formData,
    config
  );

  return getResponseData(response);
};

const getTransactionAttachments = async (transactionId, config = {}) => {
  const response = await apiClient.get(
    `${TRANSACTIONS_ENDPOINT}/${encodeURIComponent(transactionId)}/attachments`,
    config
  );
  return getResponseData(response);
};

const downloadAttachment = async (transactionId, attachmentId, config = {}) => {
  return apiClient.get(
    `${TRANSACTIONS_ENDPOINT}/${encodeURIComponent(transactionId)}/attachments/${encodeURIComponent(attachmentId)}/download`,
    { ...config, responseType: "blob" }
  );
};

const deleteAttachment = async (transactionId, attachmentId, config = {}) => {
  const response = await apiClient.delete(
    `${TRANSACTIONS_ENDPOINT}/${encodeURIComponent(transactionId)}/attachments/${encodeURIComponent(attachmentId)}`,
    config
  );
  return getResponseData(response);
};

const transactionApi = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getRecentTransactions,
  getTransactionsByAccount,
  getTransactionsByCategory,
  getTransactionsByDateRange,
  uploadAttachments,
  getTransactionAttachments,
  downloadAttachment,
  deleteAttachment,
};

export default transactionApi;
