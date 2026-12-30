import mongoose from 'mongoose';
import '../models/Account.js';
import '../models/Category.js';
import '../models/Tag.js';
import '../models/Transaction.js';
import '../models/TransactionAttachment.js';
import '../models/SavingsContribution.js';





import transactionRepository from '../repositories/transaction.repository.js';
import transactionTagRepository from '../repositories/transactionTag.repository.js';
import transactionAttachmentRepository from '../repositories/transactionAttachment.repository.js';
import accountService from './account.service.js';
import categoryService from './category.service.js';
import tagService from './tag.service.js';
import budgetService from './budget.service.js';
import savingsContributionService from './savingsContribution.service.js';
import fileService from './file.service.js';
import logger from '../utils/logger.js';
import ApiError from '../utils/ApiError.js';
import {
  getTransactionBalanceDelta,
  getTransactionBalanceAccountId,
} from '../utils/transactionBalance.js';
import {
  TRANSACTION_TYPES,
  TRANSACTION_STATUSES,
} from '../config/constants.js';

const applyBalanceForTransaction = async (
  transaction,
  sign,
  userId,
  session
) => {
  if (transaction.status !== TRANSACTION_STATUSES.COMPLETED) return;

  const delta = getTransactionBalanceDelta(transaction, sign);
  const accountId = getTransactionBalanceAccountId(transaction);

  if (delta === 0 || !accountId) return;

  await accountService.adjustBalance(accountId, delta, userId, {
    session,
    requireSufficientFunds:
      sign === 1 && transaction.transactionType === TRANSACTION_TYPES.EXPENSE,
  });
};

const validateAccountsForType = (transactionType, fromAccount, toAccount) => {
  if (transactionType === TRANSACTION_TYPES.EXPENSE) {
    if (!fromAccount) throw ApiError.badRequest('Expense requires a fromAccount');
    if (toAccount) throw ApiError.badRequest('Expense must not have a toAccount');
  }
  if (transactionType === TRANSACTION_TYPES.INCOME) {
    if (!toAccount) throw ApiError.badRequest('Income requires a toAccount');
    if (fromAccount) throw ApiError.badRequest('Income must not have a fromAccount');
  }
};

const fireBudgetAlerts = (userId, transaction) => {
  budgetService
    .checkAlerts(userId, transaction)
    .catch((err) => {
      logger.error('Budget alert check failed', {
        transactionId: String(transaction._id),
        error: err.message,
      });
    });
};


const create = async (userId, data) => {
  
  validateAccountsForType(data.transactionType, data.fromAccount, data.toAccount);

  
  if (data.fromAccount) {
    const account = await accountService.checkOwnership(data.fromAccount, userId);
    if (!account.isActive) {
      throw ApiError.badRequest('Cannot create a transaction from an inactive account');
    }
  }
  if (data.toAccount) {
    const account = await accountService.checkOwnership(data.toAccount, userId);
    if (!account.isActive) {
      throw ApiError.badRequest('Cannot create a transaction into an inactive account');
    }
  }

  await categoryService.checkTypeCompatible(
    data.categoryId,
    data.transactionType,
    userId
  );

  
  const tagIds = await tagService.resolveOrCreate(userId, data.tags);

  
  const session = await mongoose.startSession();
  let transactionId;

  try {
    await session.withTransaction(async () => {
      const transaction = await transactionRepository.create(
        {
          user: userId,
          category: data.categoryId ?? null,
          fromAccount: data.fromAccount ?? null,
          toAccount: data.toAccount ?? null,
          transactionType: data.transactionType,
          amountCents: data.amountCents,
          title: data.title.trim(),
          description: data.description ?? null,
          paymentMethod: data.paymentMethod ?? null,
          transactionDate: data.transactionDate,
          status: data.status ?? TRANSACTION_STATUSES.COMPLETED,
          referenceNumber: data.referenceNumber ?? null,
          location: data.location ?? null,
        },
        { session }
      );

      await applyBalanceForTransaction(transaction, 1, userId, session);

      if (tagIds.length > 0) {
        await transactionTagRepository.createMany(
          tagIds.map((tagId) => ({ transaction: transaction._id, tag: tagId })),
          { session }
        );
      }

      transactionId = transaction._id;
    });
  } finally {
    await session.endSession();
  }

  const created = await transactionRepository.findByIdWithDetails(
    transactionId,
    userId
  );
  fireBudgetAlerts(userId, created);
  return created;
};



const getById = async (transactionId, userId) => {
  const transaction = await transactionRepository.findByIdWithDetails(
    transactionId,
    userId
  );

  if (!transaction) {
    throw ApiError.notFound('Transaction not found');
  }

  const tagLinks = await transactionTagRepository.findByTransaction(
    transactionId
  );

  return {
    ...transaction.toObject(),
    tags: tagLinks
      .map((link) => link.tag)
      .filter(Boolean),
  };
};


const list = async (userId, options = {}) => {
  const page = Math.max(1, parseInt(options.page, 10) || 1);
  const limit = Math.min(Math.max(1, parseInt(options.limit, 10) || 20), 100);

  const [items, total] = await Promise.all([
    transactionRepository.findByUser(userId, { ...options, page, limit }),
    transactionRepository.countByUser(userId, options),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 0,
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  };
};


const update = async (transactionId, userId, data) => {
  const existing = await transactionRepository.findByIdAndUser(
    transactionId,
    userId
  );
  if (!existing) throw ApiError.notFound('Transaction not found');


  const finalType = data.transactionType ?? existing.transactionType;
  const finalAmount = data.amountCents ?? existing.amountCents;
  const finalFrom =
    data.fromAccount !== undefined ? data.fromAccount : existing.fromAccount;
  const finalTo =
    data.toAccount !== undefined ? data.toAccount : existing.toAccount;
  const finalCategory =
    data.categoryId !== undefined ? data.categoryId : existing.category;
  const finalStatus = data.status ?? existing.status;

  validateAccountsForType(finalType, finalFrom, finalTo);

  
  
  if (finalFrom) {
    const account = await accountService.checkOwnership(finalFrom, userId);
    if (!account.isActive && String(finalFrom) !== String(existing.fromAccount)) {
      throw ApiError.badRequest('Cannot move a transaction to an inactive account');
    }
  }
  if (finalTo) {
    const account = await accountService.checkOwnership(finalTo, userId);
    if (!account.isActive && String(finalTo) !== String(existing.toAccount)) {
      throw ApiError.badRequest('Cannot move a transaction to an inactive account');
    }
  }

  
  await categoryService.checkTypeCompatible(finalCategory, finalType, userId);

  
  const balanceChanged =
    finalType !== existing.transactionType ||
    finalAmount !== existing.amountCents ||
    String(finalFrom) !== String(existing.fromAccount) ||
    String(finalTo) !== String(existing.toAccount) ||
    finalStatus !== existing.status;

  
  const allowedFields = [
    'transactionType',
    'amountCents',
    'title',
    'description',
    'paymentMethod',
    'transactionDate',
    'status',
    'referenceNumber',
    'location',
  ];
  const updates = {};
  for (const field of allowedFields) {
    if (data[field] !== undefined) updates[field] = data[field];
  }
  if (data.categoryId !== undefined) updates.category = data.categoryId ?? null;
  if (data.fromAccount !== undefined) updates.fromAccount = data.fromAccount ?? null;
  if (data.toAccount !== undefined) updates.toAccount = data.toAccount ?? null;

  const tagIds =
    data.tags !== undefined
      ? await tagService.resolveOrCreate(userId, data.tags)
      : null;
  const requiresSession = balanceChanged || tagIds !== null;
  let updated;

  if (requiresSession) {
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        if (balanceChanged && existing.status === TRANSACTION_STATUSES.COMPLETED) {
          await applyBalanceForTransaction(existing, -1, userId, session);
        }

        updated = await transactionRepository.updateById(
          transactionId,
          updates,
          { session, expectedUpdatedAt: existing.updatedAt }
        );

        if (!updated) {
          throw ApiError.conflict('Transaction changed while this update was being processed. Reload and try again.');
        }

        if (balanceChanged && updated.status === TRANSACTION_STATUSES.COMPLETED) {
          await applyBalanceForTransaction(updated, 1, userId, session);
        }

        if (tagIds !== null) {
          await transactionTagRepository.deleteAllByTransaction(transactionId, {
            session,
          });
          if (tagIds.length > 0) {
            await transactionTagRepository.createMany(
              tagIds.map((tagId) => ({ transaction: transactionId, tag: tagId })),
              { session }
            );
          }
        }
      });
    } finally {
      await session.endSession();
    }
  } else {
    updated = await transactionRepository.updateById(transactionId, updates, {
      expectedUpdatedAt: existing.updatedAt,
    });
    if (!updated) {
      throw ApiError.conflict('Transaction changed while this update was being processed. Reload and try again.');
    }
  }

  await savingsContributionService.reconcileTransaction(updated);

  
  fireBudgetAlerts(userId, updated);

  
  return await transactionRepository.findByIdWithDetails(
    transactionId,
    userId
  );
};


const remove = async (transactionId, userId) => {
  const transaction = await transactionRepository.findByIdAndUser(
    transactionId,
    userId
  );
  if (!transaction) throw ApiError.notFound('Transaction not found');

  
  const attachments =
    await transactionAttachmentRepository.findByTransaction(transactionId);

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      if (transaction.status === TRANSACTION_STATUSES.COMPLETED) {
        await applyBalanceForTransaction(transaction, -1, userId, session);
      }

      await transactionTagRepository.deleteAllByTransaction(transactionId, {
        session,
      });
      const deleted = await transactionRepository.deleteById(transactionId, {
        session,
        expectedUpdatedAt: transaction.updatedAt,
      });
      if (!deleted) {
        throw ApiError.conflict('Transaction changed while deletion was being processed. Reload and try again.');
      }
    });
  } finally {
    await session.endSession();
  }

  for (const attachment of attachments) {
    try {
      await fileService.deleteFile(attachment.filePath);
    } catch (err) {
      logger.error('Failed to delete transaction attachment file after transaction deletion', {
        transactionId: String(transactionId),
        attachmentId: String(attachment._id),
        error: err.message,
      });
    }
  }

  await transactionAttachmentRepository.deleteAllByTransaction(transactionId);
  await savingsContributionService.deleteByTransaction(transactionId);

  
  return { message: 'Transaction deleted' };
};


const recent = async (userId, limit = 10) => {
  return await transactionRepository.findRecentByUser(userId, limit);
};

const byAccount = async (accountId, userId) => {
  await accountService.checkOwnership(accountId, userId);
  return await transactionRepository.findByAccount(accountId, userId);
};

const byCategory = async (categoryId, userId, options = {}) => {
  await categoryService.checkOwnership(categoryId, userId);
  return await transactionRepository.findByCategory(
    categoryId,
    userId,
    options
  );
};

const byDateRange = async (userId, startDate, endDate, filters = {}) => {
  return await transactionRepository.findByDateRange(
    userId,
    startDate,
    endDate,
    filters
  );
};


const summaryByType = async (userId, startDate, endDate) => {
  return transactionRepository.sumByTypeInRangeByCurrency(
    userId,
    startDate,
    endDate
  );
};


const summaryByTypeByCurrency = async (userId, startDate, endDate) => {
  return transactionRepository.sumByTypeInRangeByCurrency(
    userId,
    startDate,
    endDate
  );
};



const summaryByCategory = async (
  userId,
  startDate,
  endDate,
  transactionType = null
) => {
  return transactionRepository.sumByCategoryInRangeByCurrency(
    userId,
    startDate,
    endDate,
    transactionType
  );
};

const summaryByCategoryByCurrency = async (
  userId,
  startDate,
  endDate,
  transactionType = null
) => {
  return transactionRepository.sumByCategoryInRangeByCurrency(
    userId,
    startDate,
    endDate,
    transactionType
  );
};



const summaryByAccount = async (userId, accountId, startDate, endDate) => {
  await accountService.checkOwnership(accountId, userId);
  return await transactionRepository.sumByAccountInRange(
    userId,
    accountId,
    startDate,
    endDate
  );
};

const monthlyTotals = async (userId, months = 6) => {
  return transactionRepository.monthlyTotalsByCurrency(userId, months);
};

const monthlyTotalsByCurrency = async (userId, months = 6) => {
  return transactionRepository.monthlyTotalsByCurrency(
    userId,
    months
  );
};


export default {
  create,
  getById,
  list,
  update,
  remove,
  recent,
  byAccount,
  byCategory,
  byDateRange,
  summaryByType,
  summaryByTypeByCurrency,
  summaryByCategory,
  summaryByCategoryByCurrency,
  summaryByAccount,
  monthlyTotals,
  monthlyTotalsByCurrency,
};