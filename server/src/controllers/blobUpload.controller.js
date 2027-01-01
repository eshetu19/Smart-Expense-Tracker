import { del, get, head } from '@vercel/blob';
import { handleUpload } from '@vercel/blob/client';
import path from 'node:path';
import config from '../config/index.js';
import { LIMITS } from '../config/constants.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import tokenService from '../services/token.service.js';
import userRepository from '../repositories/user.repository.js';
import transactionRepository from '../repositories/transaction.repository.js';
import transactionAttachmentService from '../services/transactionAttachment.service.js';
import userService from '../services/user.service.js';
import fileService from '../services/file.service.js';

const MAX_FILE_SIZE = LIMITS.MAX_FILE_SIZE_MB * 1024 * 1024;

const PROFILE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ATTACHMENT_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];

const EXTENSIONS_BY_MIME = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'application/pdf': ['.pdf'],
};

const getAuthenticatedUser = async (req) => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Authentication required');
  }

  const accessToken = authorization.slice(7).trim();
  if (!accessToken) throw ApiError.unauthorized('Authentication required');

  const payload = tokenService.verifyAccessToken(accessToken);
  if (!payload.userId) throw ApiError.unauthorized('Invalid access token');

  const user = await userRepository.findById(payload.userId);
  if (!user || !user.isActive) {
    throw ApiError.unauthorized('User is not authorized');
  }

  return user;
};

const parseClientPayload = (clientPayload, purpose, allowedMimeTypes) => {
  let payload;

  try {
    payload = JSON.parse(clientPayload || '{}');
  } catch {
    throw ApiError.badRequest('Invalid upload metadata');
  }

  if (payload.purpose !== purpose) {
    throw ApiError.badRequest('Invalid upload purpose');
  }

  const originalFileName = path.basename(
    String(payload.originalFileName || '').replace(/\\/g, '/')
  ).trim();

  if (!originalFileName || originalFileName.length > 255) {
    throw ApiError.badRequest('Invalid original file name');
  }

  if (!allowedMimeTypes.includes(payload.mimeType)) {
    throw ApiError.badRequest('Unsupported file type');
  }

  return {
    originalFileName,
    mimeType: payload.mimeType,
    transactionId: payload.transactionId,
  };
};

const validateUploadPath = (pathname, prefix, mimeType) => {
  if (typeof pathname !== 'string' || !pathname.startsWith(prefix)) {
    throw ApiError.forbidden('Upload path is not authorized');
  }

  if (path.dirname(pathname) !== prefix.slice(0, -1)) {
    throw ApiError.badRequest('Invalid upload path');
  }

  const extension = path.extname(pathname).toLowerCase();
  if (!EXTENSIONS_BY_MIME[mimeType]?.includes(extension)) {
    throw ApiError.badRequest('File extension does not match its content type');
  }

  const fileName = path.basename(pathname);
  if (!/^[a-f0-9-]{36}\.(jpg|jpeg|png|webp|pdf)$/i.test(fileName)) {
    throw ApiError.badRequest('Invalid upload file name');
  }
};

const createUploadHandler = ({ purpose, access, token, allowedMimeTypes }) =>
  async (req, res) => {
    if (config.storage.provider !== 'blob') {
      return res.status(409).json({ error: 'Blob storage is not enabled' });
    }

    if (!token) {
      return res.status(503).json({ error: 'Blob storage is not configured' });
    }

    try {
      const result = await handleUpload({
        body: req.body,
        request: req,
        token,
        onBeforeGenerateToken: async (pathname, clientPayload) => {
          const user = await getAuthenticatedUser(req);
          const metadata = parseClientPayload(
            clientPayload,
            purpose,
            allowedMimeTypes
          );

          if (purpose === 'profilePicture') {
            validateUploadPath(
              pathname,
              `profile-pictures/${user._id}/`,
              metadata.mimeType
            );
          } else {
            if (!/^[a-f0-9]{24}$/i.test(String(metadata.transactionId || ''))) {
              throw ApiError.badRequest('Invalid transaction ID');
            }

            const transaction = await transactionRepository.findByIdAndUser(
              metadata.transactionId,
              user._id
            );

            if (!transaction) {
              throw ApiError.notFound('Transaction not found');
            }

            validateUploadPath(
              pathname,
              `transaction-attachments/${metadata.transactionId}/`,
              metadata.mimeType
            );
          }

          return {
            allowedContentTypes: allowedMimeTypes,
            maximumSizeInBytes: MAX_FILE_SIZE,
            addRandomSuffix: false,
            tokenPayload: JSON.stringify({
              userId: String(user._id),
              purpose,
              ...metadata,
            }),
          };
        },
      });

      return res.status(200).json(result);
    } catch (error) {
      const statusCode =
        Number.isInteger(error.statusCode) &&
        error.statusCode >= 400 &&
        error.statusCode < 600
          ? error.statusCode
          : 400;

      return res.status(statusCode).json({
        error: error.message || 'Unable to authorize file upload',
      });
    }
  };

export const handlePublicUpload = createUploadHandler({
  purpose: 'profilePicture',
  access: 'public',
  token: config.storage.publicToken,
  allowedMimeTypes: PROFILE_MIME_TYPES,
});

export const handlePrivateUpload = createUploadHandler({
  purpose: 'transactionAttachment',
  access: 'private',
  token: config.storage.privateToken,
  allowedMimeTypes: ATTACHMENT_MIME_TYPES,
});

const isVercelBlobUrl = (value) => {
  if (typeof value !== 'string' || value.length > 2048) return false;

  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      url.hostname.endsWith('.blob.vercel-storage.com') &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash
    );
  } catch {
    return false;
  }
};

const hasValidSignature = (buffer, mimeType) => {
  switch (mimeType) {
    case 'image/jpeg':
      return buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff;
    case 'image/png':
      return buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
          Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
        );
    case 'image/webp':
      return buffer.length >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP';
    case 'application/pdf':
      return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
    default:
      return false;
  }
};

const inspectBlob = async (url, access, token, prefix, allowedMimeTypes) => {
  if (!isVercelBlobUrl(url)) {
    throw ApiError.badRequest('Invalid Blob URL');
  }

  let metadata;

  try {
    metadata = await head(url, { token });
  } catch {
    throw ApiError.badRequest('Uploaded file could not be verified');
  }

  if (
    metadata.url !== url ||
    !metadata.pathname.startsWith(prefix) ||
    path.dirname(metadata.pathname) !== prefix.slice(0, -1) ||
    !allowedMimeTypes.includes(metadata.contentType) ||
    !Number.isInteger(metadata.size) ||
    metadata.size < 1 ||
    metadata.size > MAX_FILE_SIZE
  ) {
    throw ApiError.badRequest('Uploaded file metadata is invalid');
  }

  let blob;

  try {
    blob = await get(url, { access, token });
  } catch {
    throw ApiError.badRequest('Uploaded file could not be inspected');
  }

  if (!blob || blob.statusCode !== 200 || !blob.stream) {
    throw ApiError.badRequest('Uploaded file could not be inspected');
  }

  const reader = blob.stream.getReader();
  let header = Buffer.alloc(0);

  try {
    while (header.length < 12) {
      const { done, value } = await reader.read();
      if (done) break;
      header = Buffer.concat([header, Buffer.from(value)]);
    }
  } finally {
    await reader.cancel().catch(() => {});
  }

  if (!hasValidSignature(header, metadata.contentType)) {
    await del(url, { token }).catch(() => {});
    throw ApiError.badRequest(
      'Uploaded file content does not match its declared file type'
    );
  }

  return metadata;
};

export const confirmProfilePicture = async (req, res, next) => {
  try {
    if (config.storage.provider !== 'blob') {
      throw ApiError.conflict('Blob storage is not enabled');
    }

    const userId = req.user.userId;
    const metadata = await inspectBlob(
      req.body?.url,
      'public',
      config.storage.publicToken,
      `profile-pictures/${userId}/`,
      PROFILE_MIME_TYPES
    );

    const filePath = `blob:public:${metadata.url}`;
    let user;

    try {
      user = await userService.updateProfileImage(userId, filePath);
    } catch (error) {
      await fileService.deleteFile(filePath).catch(() => {});
      throw error;
    }

    const avatarUrl = fileService.buildPublicUrl(filePath);

    return res.status(200).json(
      new ApiResponse(200, { user, avatarUrl }, 'Avatar updated')
    );
  } catch (error) {
    return next(error);
  }
};

export const confirmTransactionAttachment = async (req, res, next) => {
  try {
    if (config.storage.provider !== 'blob') {
      throw ApiError.conflict('Blob storage is not enabled');
    }

    const transactionId = req.params.transactionId;
    const metadata = await inspectBlob(
      req.body?.url,
      'private',
      config.storage.privateToken,
      `transaction-attachments/${transactionId}/`,
      ATTACHMENT_MIME_TYPES
    );

    const originalFileName = path.basename(
      String(req.body?.originalFileName || '').replace(/\\/g, '/')
    ).trim();

    if (!originalFileName || originalFileName.length > 255) {
      await del(metadata.url, { token: config.storage.privateToken }).catch(() => {});
      throw ApiError.badRequest('Invalid original file name');
    }

    const attachment = await transactionAttachmentService.saveBlobUpload(
      transactionId,
      req.user.userId,
      {
        url: metadata.url,
        pathname: metadata.pathname,
        contentType: metadata.contentType,
        size: metadata.size,
        originalFileName,
      }
    );

    const item = attachment.toObject();
    delete item.filePath;
    item.url = `${req.baseUrl}/${transactionId}/attachments/${attachment._id}/download`;

    return res.status(201).json(
      new ApiResponse(201, { attachment: item }, 'Attachment added')
    );
  } catch (error) {
    return next(error);
  }
};
