
import fs from 'fs/promises';
import { createReadStream } from 'fs';
import path from 'path';
import crypto from 'crypto';
import { put, del, get } from '@vercel/blob';
import config from '../config/index.js';
import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';
import { Readable } from 'node:stream';
const UPLOAD_ROOT = path.resolve(process.cwd(), config.upload.dir);
const PROFILE_PICTURES_DIR = path.join(UPLOAD_ROOT, 'profile_pictures');
const TRANSACTION_ATTACHMENTS_DIR = path.join(
  UPLOAD_ROOT,
  'transaction_attachments'
);
const REPORT_EXPORTS_DIR = path.join(UPLOAD_ROOT, 'report_exports');

const SUBFOLDERS = {
  profilePictures: PROFILE_PICTURES_DIR,
  transactionAttachments: TRANSACTION_ATTACHMENTS_DIR,
  reportExports: REPORT_EXPORTS_DIR,
};

const BLOB_PREFIX = 'blob:';

const assertSafePath = (filePath) => {
  const resolved = path.resolve(filePath);

  if (!resolved.startsWith(UPLOAD_ROOT + path.sep)) {
    throw ApiError.badRequest('Invalid file path');
  }

  return resolved;
};

const getBlobConfig = (folder) => {
  const isPublic = folder === 'profilePictures';

  const storeId = isPublic
    ? config.storage.publicStoreId
    : config.storage.privateStoreId;

  const token = isPublic
    ? config.storage.publicToken
    : config.storage.privateToken;

  if (!storeId) {
    throw ApiError.internal(
      `Missing ${isPublic ? 'public' : 'private'} Blob store ID`
    );
  }

  return {
    access: isPublic ? 'public' : 'private',
    storeId,
    ...(token ? { token } : {}),
  };
};

const parseBlobPath = (filePath) => {
  if (typeof filePath !== 'string' || !filePath.startsWith(BLOB_PREFIX)) {
    return null;
  }

  const separatorIndex = filePath.indexOf(':', BLOB_PREFIX.length);

  if (separatorIndex === -1) {
    throw ApiError.badRequest('Invalid Blob file reference');
  }

  const access = filePath.slice(BLOB_PREFIX.length, separatorIndex);
  const url = filePath.slice(separatorIndex + 1);

  if (!['public', 'private'].includes(access) || !url) {
    throw ApiError.badRequest('Invalid Blob file reference');
  }

  return { access, url };
};

const ensureDirectories = async () => {
  if (config.storage.provider === 'blob') return;

  await fs.mkdir(UPLOAD_ROOT, { recursive: true });

  await Promise.all(
    Object.values(SUBFOLDERS).map((dir) =>
      fs.mkdir(dir, { recursive: true })
    )
  );
};

const isValidFileSignature = (file) => {
  const buffer = file.buffer;

  if (!Buffer.isBuffer(buffer)) return false;

  switch (file.mimetype) {
    case 'image/jpeg':
      return (
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
      );

    case 'image/png':
      return (
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
          Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
        )
      );

    case 'image/webp':
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );

    case 'application/pdf':
      return buffer.subarray(0, 5).toString('ascii') === '%PDF-';

    case 'text/csv':
      return true;

    default:
      return false;
  }
};

const saveFile = async (file, options) => {
  if (!file) throw ApiError.badRequest('No file provided');

  const folder = SUBFOLDERS[options.folder];

  if (!folder) {
    throw ApiError.badRequest(`Unknown folder: ${options.folder}`);
  }

  const allowedMimeTypes = {
    profilePictures: ['image/jpeg', 'image/png', 'image/webp'],
    transactionAttachments: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/pdf',
    ],
    reportExports: ['text/csv', 'application/pdf'],
  }[options.folder];

  let buffer = file.buffer;

  if (!Buffer.isBuffer(buffer) && file.path) {
    buffer = await fs.readFile(file.path);
  }

  const validatedFile = { ...file, buffer };

  if (
    !allowedMimeTypes.includes(file.mimetype) ||
    !isValidFileSignature(validatedFile)
  ) {
    throw ApiError.badRequest(
      'Uploaded file content does not match an allowed file type'
    );
  }

  const originalFileName = path.basename(
    String(file.originalname).replace(/\\/g, '/')
  );

  const extension = path.extname(originalFileName).toLowerCase();
  const storedFileName = `${crypto.randomUUID()}${extension}`;

  if (config.storage.provider === 'blob') {
    const blobConfig = getBlobConfig(options.folder);
    const pathname = `${options.folder.replace(
      /([A-Z])/g,
      '_$1'
    ).toLowerCase()}/${storedFileName}`;

    try {
      const blob = await put(pathname, buffer, {
        ...blobConfig,
        addRandomSuffix: false,
        contentType: file.mimetype,
      });

      return {
        originalFileName,
        storedFileName,
        filePath: `${BLOB_PREFIX}${blobConfig.access}:${blob.url}`,
        mimeType: file.mimetype,
        fileSize: buffer.length,
      };
    } catch (error) {
      logger.error('Blob upload failed', { error: error.message });
      throw ApiError.internal('Failed to upload file');
    }
  }

  const filePath = path.join(folder, storedFileName);

  await fs.mkdir(folder, { recursive: true });
  await fs.writeFile(filePath, buffer);

  return {
    originalFileName,
    storedFileName,
    filePath,
    mimeType: file.mimetype,
    fileSize: buffer.length,
  };
};

const deleteFile = async (filePath) => {
  if (!filePath) return { deleted: false };

  const blobReference = parseBlobPath(filePath);

  if (blobReference) {
    const folder =
      blobReference.access === 'public'
        ? 'profilePictures'
        : 'transactionAttachments';

    try {
      const { token } = getBlobConfig(folder);
      await del(blobReference.url, { token });

      return { deleted: true };
    } catch (error) {
      logger.error('Failed to delete Blob file', {
        error: error.message,
      });

      throw ApiError.internal('Failed to delete file');
    }
  }

  let absolutePath;

  try {
    absolutePath = assertSafePath(filePath);
  } catch (error) {
    logger.warn('Refused to delete file outside upload root', { filePath });
    return { deleted: false };
  }

  try {
    await fs.unlink(absolutePath);
    return { deleted: true };
  } catch (error) {
    if (error.code === 'ENOENT') {
      return { deleted: false };
    }

    logger.error('Failed to delete file', {
      filePath: absolutePath,
      error: error.message,
    });

    throw ApiError.internal('Failed to delete file');
  }
};

const getAbsolutePath = (filePath) => {
  if (parseBlobPath(filePath)) {
    throw ApiError.badRequest(
      'Blob files do not have a local filesystem path'
    );
  }

  return assertSafePath(filePath);
};

const getFile = async (filePath) => {
  if (!filePath) {
    throw ApiError.notFound('File not found');
  }

  const blobReference = parseBlobPath(filePath);

  if (blobReference) {
    if (blobReference.access !== 'private') {
      throw ApiError.badRequest(
        'Public files should be accessed through their public URL'
      );
    }

    try {
      const blob = await get(blobReference.url, {
        ...getBlobConfig('transactionAttachments'),
      });

      if (!blob || blob.statusCode !== 200) {
        throw ApiError.notFound('File not found');
      }

      return {
        stream: Readable.fromWeb(blob.stream),
        contentType: blob.blob.contentType,
        size: blob.blob.size,
      };
    } catch (error) {
      if (error.statusCode === 404) throw error;

      logger.error('Failed to retrieve Blob file', {
        error: error.message,
      });

      throw ApiError.internal('Failed to retrieve file');
    }
  }

  const absolutePath = assertSafePath(filePath);
  const stats = await fs.stat(absolutePath);

  return {
    stream: createReadStream(absolutePath),
    size: stats.size,
  };
};

const buildPublicUrl = (filePath) => {
  if (!filePath) return null;

  const blobReference = parseBlobPath(filePath);

  if (blobReference) {
    if (blobReference.access !== 'public') {
      throw ApiError.badRequest(
        'Only profile pictures can be served publicly'
      );
    }

    return blobReference.url;
  }

  const absolutePath = assertSafePath(filePath);
  const relative = path.relative(PROFILE_PICTURES_DIR, absolutePath);

  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw ApiError.badRequest(
      'Only profile pictures can be served publicly'
    );
  }

  return `${config.app.apiPrefix}/static/profile-pictures/${encodeURIComponent(
    path.basename(absolutePath)
  )}`;
};

const getProfilePicturesDir = () => PROFILE_PICTURES_DIR;
const getUploadRoot = () => UPLOAD_ROOT;

export default {
  ensureDirectories,
  saveFile,
  deleteFile,
  getAbsolutePath,
  getFile,
  buildPublicUrl,
  getProfilePicturesDir,
  getUploadRoot,
};
