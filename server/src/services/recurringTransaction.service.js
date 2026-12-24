
import recurringTransactionRepository from '../repositories/recurringTransaction.repository.js';
import transactionRepository from '../repositories/transaction.repository.js';
import accountService from './account.service.js';
import categoryService from './category.service.js';
import transactionService from './transaction.service.js';
import notificationService from './notification.service.js';
import logger from '../utils/logger.js';
import ApiError from '../utils/ApiError.js';
import { computeNextDate, advanceToFuture } from '../utils/recurrence.js';
import {
  TRANSACTION_TYPES,
  NOTIFICATION_TYPES,
  LIMITS,
} from '../config/constants.js';

const toEndOfDay = (value) => {
  const date = new Date(value);
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    date.setUTCHours(23, 59, 59, 999);
  }
  return date;
};


const create = async (userId, data) => {
  
  const count = await recurringTransactionRepository.countActiveByUser(userId);
  if (count >= LIMITS.MAX_RECURRING_PER_USER) {
    throw ApiError.badRequest(
      `Maximum of ${LIMITS.MAX_RECURRING_PER_USER} recurring transactions allowed`
    );
  }

  
  const account = await accountService.checkOwnership(data.accountId, userId);
  if (!account.isActive) {
    throw ApiError.badRequest('Cannot create a recurring transaction for an inactive account');
  }

  
  if (data.categoryId) {
    await categoryService.checkTypeCompatible(
      data.categoryId,
      data.transactionType,
      userId
    );
  }

  
  const startDate = new Date(data.startDate);
  const endDate = data.endDate ? toEndOfDay(data.endDate) : null;
  if (endDate && endDate < startDate) {
    throw ApiError.badRequest('End date must be on or after start date');
  }

  
  const now = new Date();
  const startsToday =
    /^\d{4}-\d{2}-\d{2}$/.test(data.startDate) &&
    data.startDate === now.toISOString().slice(0, 10);
  const firstExecution =
    startDate > now || startsToday
      ? startDate
      : advanceToFuture(startDate, data.frequency, now, startDate);

  
  if (endDate && firstExecution > endDate) {
    throw ApiError.badRequest(
      'The recurring period has already ended; no future execution is possible'
    );
  }

  return await recurringTransactionRepository.create({
    user: userId,
    category: data.categoryId ?? null,
    account: data.accountId,
    title: data.title.trim(),
    description: data.description ?? null,
    transactionType: data.transactionType,
    amountCents: data.amountCents,
    frequency: data.frequency,
    startDate,
    endDate,
    nextExecutionDate: firstExecution,
    lastExecutionDate: null,
    isActive: true,
  });
};


const getById = async (recurringId, userId) => {
  const template = await recurringTransactionRepository.findByIdAndUserWithDetails(
    recurringId,
    userId
  );
  if (!template) throw ApiError.notFound('Recurring transaction not found');
  return template;
};


const list = async (userId, options = {}) => {
  const { includeInactive = false } = options;
  return includeInactive
    ? await recurringTransactionRepository.findByUser(userId)
    : await recurringTransactionRepository.findActiveByUser(userId);
};


const update = async (recurringId, userId, data) => {
  const existing = await recurringTransactionRepository.findByIdAndUser(
    recurringId,
    userId
  );
  if (!existing) throw ApiError.notFound('Recurring transaction not found');

  
  const allowedFields = [
    'title',
    'description',
    'amountCents',
    'endDate',
  ];
  const updates = {};
  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      updates[field] =
        field === 'title'
          ? data[field].trim()
          : field === 'endDate' && data[field] !== null
          ? toEndOfDay(data[field])
          : data[field];
    }
  }

  
  if (data.categoryId !== undefined) {
    if (data.categoryId !== null) {
      await categoryService.checkTypeCompatible(
        data.categoryId,
        existing.transactionType,
        userId
      );
    }
    updates.category = data.categoryId ?? null;
  }

  
  if (data.accountId !== undefined) {
    const account = await accountService.checkOwnership(data.accountId, userId);
    if (!account.isActive) {
      throw ApiError.badRequest('Cannot assign an inactive account to a recurring transaction');
    }
    updates.account = data.accountId;
  }

  
  if (data.frequency !== undefined && data.frequency !== existing.frequency) {
    updates.frequency = data.frequency;
    updates.nextExecutionDate = advanceToFuture(
      existing.startDate,
      data.frequency,
      new Date(),
      existing.startDate
    );
  }

  
  const finalStart = updates.startDate ?? existing.startDate;
  const finalEnd = Object.hasOwn(updates, 'endDate')
    ? updates.endDate
    : existing.endDate;
  if (finalEnd && finalEnd < finalStart) {
    throw ApiError.badRequest('End date must be on or after start date');
  }

  const finalNextExecution = updates.nextExecutionDate ?? existing.nextExecutionDate;
  if (finalEnd && finalNextExecution > finalEnd) {
    updates.isActive = false;
  }

  return await recurringTransactionRepository.updateById(recurringId, updates);
};


const pause = async (recurringId, userId) => {
  const template = await recurringTransactionRepository.findByIdAndUser(
    recurringId,
    userId
  );
  if (!template) throw ApiError.notFound('Recurring transaction not found');
  if (!template.isActive) return { message: 'Already paused' };

  await recurringTransactionRepository.deactivate(recurringId);
  return { message: 'Recurring transaction paused' };
};

const resume = async (recurringId, userId) => {
  const template = await recurringTransactionRepository.findByIdAndUser(
    recurringId,
    userId
  );
  if (!template) throw ApiError.notFound('Recurring transaction not found');
  if (template.isActive) return { message: 'Already active' };

  
  const account = await accountService.checkOwnership(template.account, userId);
  if (!account.isActive) {
    throw ApiError.badRequest('Cannot resume a recurring transaction with an inactive account');
  }

  const nextExecutionDate = advanceToFuture(
    new Date(template.nextExecutionDate),
    template.frequency,
    new Date(),
    template.startDate
  );

  if (template.endDate && nextExecutionDate > template.endDate) {
    throw ApiError.badRequest('The recurring period has ended');
  }

  await recurringTransactionRepository.updateById(recurringId, {
    isActive: true,
    nextExecutionDate,
  });
  return { message: 'Recurring transaction resumed' };
};

const remove = async (recurringId, userId) => {
  const template = await recurringTransactionRepository.findByIdAndUser(
    recurringId,
    userId
  );
  if (!template) throw ApiError.notFound('Recurring transaction not found');

  await recurringTransactionRepository.deleteById(recurringId);
  return { message: 'Recurring transaction deleted' };
};




const executeOne = async (template) => {
  
  const transactionInput = {
    transactionType: template.transactionType,
    amountCents: template.amountCents,
    title: template.title,
    description: template.description ?? null,
    transactionDate: template.nextExecutionDate,
    categoryId: template.category ? (template.category._id ?? template.category) : null,
    fromAccount:
      template.transactionType === TRANSACTION_TYPES.EXPENSE
        ? template.account
        : null,
    toAccount:
      template.transactionType === TRANSACTION_TYPES.INCOME
        ? template.account
        : null,
    referenceNumber: `recurring:${template._id}:${new Date(template.nextExecutionDate).toISOString()}`,
  };

  
  const referenceNumber = transactionInput.referenceNumber;
  const existingTransaction =
    await transactionRepository.findByUserAndReferenceNumber(
      template.user,
      referenceNumber
    );
  const transaction =
    existingTransaction ??
    (await transactionService.create(template.user, transactionInput));

  
  const nextExecutionDate = computeNextDate(
    template.nextExecutionDate,
    template.frequency,
    template.startDate
  );

 
  const endDate = template.endDate ? new Date(template.endDate) : null;
  const stillActive = !endDate || nextExecutionDate <= endDate;

  const advanced = await recurringTransactionRepository.updateExecutionDates(
    template._id,
    template.nextExecutionDate,
    nextExecutionDate,
    template.executionLockUntil,
    stillActive
  );
  if (!advanced) {
    throw ApiError.conflict('Recurring execution lease was lost before completion');
  }

  return { transaction, nextExecutionDate, stillActive };
};


const notifyRecurringExecution = async (
  userId,
  recurringId,
  scheduledDate,
  notificationType,
  title,
  message
) => {
  try {
    const exists = await notificationService.existsForEntity(
      userId,
      notificationType,
      recurringId,
      scheduledDate
    );
    if (exists) return;

    await notificationService.create({
      user: userId,
      title,
      message,
      notificationType,
      relatedEntity: {
        entityType: 'RecurringTransaction',
        entityId: recurringId,
      },
    });
  } catch (err) {
    logger.error('Recurring execution notification failed', {
      recurringId: String(recurringId),
      error: err.message,
    });
  }
};

const executeDue = async (asOf = new Date()) => {
  const due = await recurringTransactionRepository.findDueForExecution(asOf);
  let executed = 0;
  let failed = 0;

  for (const template of due) {
    let claimed = null;
    try {
      claimed = await recurringTransactionRepository.claimForExecution(
        template._id,
        template.nextExecutionDate,
        new Date()
      );
      if (!claimed) continue;

      const account = await accountService.checkOwnership(
        claimed.account,
        claimed.user
      );
      if (!account.isActive) {
        logger.warn('Recurring template skipped — account inactive', {
          recurringId: String(claimed._id),
        });
        await recurringTransactionRepository.deactivate(claimed._id);
        continue;
      }

     
      await executeOne(claimed);
      executed++;

      await notifyRecurringExecution(
        claimed.user,
        claimed._id,
        claimed.nextExecutionDate,
        NOTIFICATION_TYPES.RECURRING_DUE,
        `Recurring transaction executed: ${claimed.title}`,
        `${claimed.title} ran on ${new Date(claimed.nextExecutionDate).toISOString().split('T')[0]}. Amount: ${(claimed.amountCents / 100).toFixed(2)}.`
      );
    } catch (err) {
      failed++;
      if (claimed) {
        try {
          await recurringTransactionRepository.releaseExecutionClaim(
            claimed._id,
            claimed.nextExecutionDate,
            claimed.executionLockUntil
          );
        } catch (releaseError) {
          logger.error('Failed to release recurring execution lease', {
            recurringId: String(claimed._id),
            error: releaseError.message,
          });
        }
      }
      logger.error('Recurring execution failed', {
        recurringId: String(template._id),
        error: err.message,
      });

      
      await notifyRecurringExecution(
        template.user,
        template._id,
        template.nextExecutionDate,
        NOTIFICATION_TYPES.RECURRING_FAILED,
        `Recurring transaction failed: ${template.title}`,
        `We couldn't run "${template.title}" on ${new Date(template.nextExecutionDate).toISOString().split('T')[0]}. Reason: ${err.message}.`
      );
    }
  }

  return { processed: due.length, executed, failed };
};


const upcoming = async (userId, days = 7) => {
  return await recurringTransactionRepository.findUpcomingInDays(userId, days);
};


export default {
  create,
  getById,
  list,
  update,
  pause,
  resume,
  remove,
  executeDue,
  upcoming,
};