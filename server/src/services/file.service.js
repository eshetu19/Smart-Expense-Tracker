
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import config from '../config/index.js';
import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';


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


const assertSafePath = (filePath) => {
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(UPLOAD_ROOT + path.sep)) {
    throw ApiError.badRequest('Invalid file path');
  }
  return resolved;
};


const ensureDirectories = async () => {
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
    case 'text/csv':
      return true;
    default:
      return false;
  }
};

const saveFile = async (file, options) => {
  if (!file) throw ApiError.badRequest('No file provided');

  const folder = SUBFOLDERS[options.folder];
  if (!folder) throw ApiError.badRequest(`Unknown folder: ${options.folder}`);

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

  if (
    !allowedMimeTypes.includes(file.mimetype) ||
    !isValidFileSignature(file)
  ) {
    throw ApiError.badRequest('Uploaded file content does not match an allowed file type');
  }

  
  const originalFileName = path.basename(String(file.originalname).replace(/\\/g, '/'));
  const extension = path.extname(originalFileName).toLowerCase();
  const storedFileName = `${crypto.randomUUID()}${extension}`;
  const filePath = path.join(folder, storedFileName);

  
  await fs.mkdir(folder, { recursive: true });

  
  if (file.buffer) {
    await fs.writeFile(filePath, file.buffer);
  } else if (file.path) {
    
    await fs.rename(file.path, filePath);
  } else {
    throw ApiError.badRequest('Uploaded file has neither buffer nor path');
  }

  return {
    originalFileName,
    storedFileName,
    filePath,
    mimeType: file.mimetype,
    fileSize: file.size,
  };
};



const deleteFile = async (filePath) => {
  if (!filePath) return { deleted: false };

  let absolutePath;
  try {
    absolutePath = assertSafePath(filePath);
  } catch (err) {
    
    logger.warn('Refused to delete file outside upload root', { filePath });
    return { deleted: false };
  }

  try {
    await fs.unlink(absolutePath);
    return { deleted: true };
  } catch (err) {
    if (err.code === 'ENOENT') {
      
      return { deleted: false };
    }
    
    logger.error('Failed to delete file', {
      filePath: absolutePath,
      error: err.message,
    });
    throw ApiError.internal('Failed to delete file');
  }
};


const getAbsolutePath = (filePath) => {
  return assertSafePath(filePath);
};


const buildPublicUrl = (filePath) => {
  if (!filePath) return null;

  const absolutePath = assertSafePath(filePath);
  const relative = path.relative(PROFILE_PICTURES_DIR, absolutePath);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw ApiError.badRequest('Only profile pictures can be served publicly');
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
  buildPublicUrl,
  getProfilePicturesDir,
  getUploadRoot,
};