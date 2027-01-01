import transactionAttachmentRepository from '../repositories/transactionAttachment.repository.js';
import transactionRepository from '../repositories/transaction.repository.js';
import fileService from './file.service.js';
import logger from '../utils/logger.js';
import ApiError from '../utils/ApiError.js';
import { LIMITS } from '../config/constants.js';

const saveMany = async (transactionId, userId, files) => {
  const transaction = await transactionRepository.findByIdAndUser(
    transactionId,
    userId
  );

  if (!transaction) throw ApiError.notFound('Transaction not found');

  if (!Array.isArray(files) || files.length === 0) {
    throw ApiError.badRequest('No files provided');
  }

  const existingCount =
    await transactionAttachmentRepository.countByTransaction(transactionId);

  if (existingCount + files.length > LIMITS.MAX_ATTACHMENTS_PER_TRANSACTION) {
    throw ApiError.badRequest(
      `Attachment limit exceeded. Max: ${LIMITS.MAX_ATTACHMENTS_PER_TRANSACTION} per transaction`
    );
  }

  const saved = [];
  const savedFilePaths = [];

  try {
    for (const file of files) {
      const meta = await fileService.saveFile(file, {
        folder: 'transactionAttachments',
      });

      savedFilePaths.push(meta.filePath);

      const attachment = await transactionAttachmentRepository.create({
        transaction: transactionId,
        originalFileName: meta.originalFileName,
        storedFileName: meta.storedFileName,
        filePath: meta.filePath,
        mimeType: meta.mimeType,
        fileSize: meta.fileSize,
      });

      saved.push(attachment);
    }
  } catch (err) {
    for (const filePath of savedFilePaths) {
      try {
        await fileService.deleteFile(filePath);
      } catch (cleanupErr) {
        logger.warn(
          'Failed to clean up attachment file after partial failure',
          {
            filePath,
            error: cleanupErr.message,
          }
        );
      }
    }

    for (const attachment of saved) {
      try {
        await transactionAttachmentRepository.deleteById(attachment._id);
      } catch (cleanupErr) {
        logger.warn(
          'Failed to clean up attachment record after partial failure',
          {
            attachmentId: String(attachment._id),
            error: cleanupErr.message,
          }
        );
      }
    }

    throw err;
  }

  return saved;
};

const saveBlobUpload = async (transactionId, userId, metadata) => {
  const transaction = await transactionRepository.findByIdAndUser(
    transactionId,
    userId
  );

  if (!transaction) throw ApiError.notFound('Transaction not found');

  const filePath = `blob:private:${metadata.url}`;
  const existing = await transactionAttachmentRepository.findByFilePath(filePath);
  if (existing) return existing;

  const existingCount =
    await transactionAttachmentRepository.countByTransaction(transactionId);

  if (existingCount >= LIMITS.MAX_ATTACHMENTS_PER_TRANSACTION) {
    await fileService.deleteFile(filePath).catch(() => {});
    throw ApiError.badRequest(
      `Attachment limit exceeded. Max: ${LIMITS.MAX_ATTACHMENTS_PER_TRANSACTION} per transaction`
    );
  }

  try {
    return await transactionAttachmentRepository.create({
      transaction: transactionId,
      originalFileName: metadata.originalFileName,
      storedFileName: metadata.pathname.split('/').pop(),
      filePath,
      mimeType: metadata.contentType,
      fileSize: metadata.size,
    });
  } catch (error) {
    await fileService.deleteFile(filePath).catch(() => {});
    throw error;
  }
};

const getDownloadFile = async (attachmentId, transactionId, userId) => {
  const attachment = await transactionAttachmentRepository.findById(
    attachmentId
  );

  if (
    !attachment ||
    String(attachment.transaction) !== String(transactionId)
  ) {
    throw ApiError.notFound('Attachment not found');
  }

  const transaction = await transactionRepository.findByIdAndUser(
    transactionId,
    userId
  );

  if (!transaction) throw ApiError.notFound('Attachment not found');

  const file = await fileService.getFile(attachment.filePath);

  return {
    stream: file.stream,
    fileName: attachment.originalFileName,
    mimeType: file.contentType || attachment.mimeType,
    size: file.size,
  };
};

const listByTransaction = async (transactionId, userId) => {
  const transaction = await transactionRepository.findByIdAndUser(
    transactionId,
    userId
  );

  if (!transaction) throw ApiError.notFound('Transaction not found');

  return await transactionAttachmentRepository.findByTransaction(
    transactionId
  );
};

const remove = async (attachmentId, transactionId, userId) => {
  const attachment = await transactionAttachmentRepository.findById(
    attachmentId
  );

  if (
    !attachment ||
    String(attachment.transaction) !== String(transactionId)
  ) {
    throw ApiError.notFound('Attachment not found');
  }

  const transaction = await transactionRepository.findByIdAndUser(
    transactionId,
    userId
  );

  if (!transaction) throw ApiError.notFound('Attachment not found');

  await fileService.deleteFile(attachment.filePath);

  await transactionAttachmentRepository.deleteById(attachmentId);

  return { message: 'Attachment deleted' };
};

export default {
  saveMany,
  saveBlobUpload,
  listByTransaction,
  getDownloadFile,
  remove,
};
