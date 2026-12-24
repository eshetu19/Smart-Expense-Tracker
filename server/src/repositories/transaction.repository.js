
import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import {
  TRANSACTION_TYPES,
  TRANSACTION_STATUSES,
  LIMITS,
} from '../config/constants.js';

const toEndDate = (value) => {
  const date = new Date(value);
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    date.setUTCHours(23, 59, 59, 999);
  }
  return date;
};

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, (match) => `\\${match}`);

const buildFilterQuery = (userId, options = {}) => {
  const {
    transactionType,
    categoryId,
    accountId,
    status,
    startDate,
    endDate,
    minAmount,
    maxAmount,
    search,
  } = options;

  const query = { user: userId };
  const andConditions = [];

  if (transactionType) query.transactionType = transactionType;
  if (categoryId) query.category = categoryId;
  if (status) query.status = status;

  if (accountId) {
    andConditions.push({
      $or: [{ fromAccount: accountId }, { toAccount: accountId }],
    });
  }

  if (startDate || endDate) {
    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = toEndDate(endDate);
    query.transactionDate = dateFilter;
  }

  if (minAmount !== undefined || maxAmount !== undefined) {
    const amountFilter = {};
    if (minAmount !== undefined) amountFilter.$gte = Math.round(minAmount * 100);
    if (maxAmount !== undefined) amountFilter.$lte = Math.round(maxAmount * 100);
    query.amountCents = amountFilter;
  }

  if (search && search.trim()) {
    const term = escapeRegex(search.trim());
    andConditions.push({
      $or: [
        { title: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
        { referenceNumber: { $regex: term, $options: 'i' } },
      ],
    });
  }

  if (andConditions.length > 0) {
    query.$and = andConditions;
  }

  return query;
};

const findById = (id) => Transaction.findById(id);

const findByIdAndUser = (id, userId) =>
  Transaction.findOne({ _id: id, user: userId });

const findByUserAndReferenceNumber = (userId, referenceNumber) =>
  Transaction.findOne({ user: userId, referenceNumber });

const findByIdWithDetails = (id, userId) =>
  Transaction.findOne({ _id: id, user: userId })
    .populate('category', 'name color icon transactionType')
    .populate('fromAccount', 'name accountType currency')
    .populate('toAccount', 'name accountType currency');

const findByUser = (userId, options = {}) => {
  const {
    page = 1,
    limit = LIMITS.DEFAULT_PAGE_SIZE,
    sortBy = 'transactionDate',
    sortOrder = 'desc',
  } = options;

  const query = buildFilterQuery(userId, options);
  const sortDirection = sortOrder === 'asc' ? 1 : -1;
  const safeLimit = Math.min(limit, LIMITS.MAX_PAGE_SIZE);
  const skip = (page - 1) * safeLimit;

  return Transaction.find(query)
    .sort({ [sortBy]: sortDirection })
    .skip(skip)
    .limit(safeLimit)
    .populate('category', 'name color icon')
    .populate('fromAccount', 'name')
    .populate('toAccount', 'name');
};

const countByUser = async (userId, options = {}) => {
  const query = buildFilterQuery(userId, options);
  return Transaction.countDocuments(query);
};

const findRecentByUser = (userId, limit = 10) =>
  Transaction.find({ user: userId })
    .sort({ transactionDate: -1 })
    .limit(limit)
    .populate('category', 'name color icon')
    .populate('fromAccount', 'name')
    .populate('toAccount', 'name');

const findByAccount = (accountId, userId) =>
  Transaction.find({
    user: userId,
    $or: [{ fromAccount: accountId }, { toAccount: accountId }],
  }).sort({ transactionDate: -1 });

const findByCategory = (categoryId, userId, options = {}) => {
  const { startDate, endDate, page = 1, limit = LIMITS.DEFAULT_PAGE_SIZE } = options;
  const query = { user: userId, category: categoryId };

  if (startDate || endDate) {
    query.transactionDate = {};
    if (startDate) query.transactionDate.$gte = new Date(startDate);
    if (endDate) query.transactionDate.$lte = toEndDate(endDate);
  }

  return Transaction.find(query)
    .sort({ transactionDate: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
};

const findByDateRange = (userId, startDate, endDate, filters = {}) => {
  const query = {
    user: userId,
    transactionDate: {
      $gte: new Date(startDate),
      $lte: toEndDate(endDate),
    },
  };

  if (filters.status) query.status = filters.status;

  return Transaction.find(query).sort({ transactionDate: -1 });
};

const sumByTypeInRange = async (userId, startDate, endDate) => {
  const result = await Transaction.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        transactionDate: {
          $gte: new Date(startDate),
          $lte: toEndDate(endDate),
        },
        status: TRANSACTION_STATUSES.COMPLETED,
      },
    },
    {
      $group: {
        _id: '$transactionType',
        total: { $sum: '$amountCents' },
        count: { $sum: 1 },
      },
    },
  ]);

  const summary = {
    [TRANSACTION_TYPES.INCOME]:  { total: 0, count: 0 },
    [TRANSACTION_TYPES.EXPENSE]: { total: 0, count: 0 },
  };

  for (const row of result) {
    summary[row._id] = { total: row.total, count: row.count };
  }

  return summary;
};


const sumByTypeInRangeByCurrency = async (userId, startDate, endDate) => {
  return Transaction.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        transactionDate: {
          $gte: new Date(startDate),
          $lte: toEndDate(endDate),
        },
        status: TRANSACTION_STATUSES.COMPLETED,
      },
    },
    {
      $lookup: {
        from: 'accounts',
        let: {
          accountId: {
            $cond: [
              { $eq: ['$transactionType', TRANSACTION_TYPES.INCOME] },
              '$toAccount',
              '$fromAccount',
            ],
          },
        },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ['$_id', '$$accountId'] },
            },
          },
          {
            $project: { currency: 1 },
          },
        ],
        as: 'account',
      },
    },
    { $unwind: '$account' },
    {
      $group: {
        _id: {
          currency: '$account.currency',
          type: '$transactionType',
        },
        total: { $sum: '$amountCents' },
        count: { $sum: 1 },
      },
    },
    {
      $sort: {
        '_id.currency': 1,
        '_id.type': 1,
      },
    },
  ]);
};



const sumByCategoryInRange = (userId, startDate, endDate, transactionType) => {
  const match = {
    user: new mongoose.Types.ObjectId(userId),
    transactionDate: {
      $gte: new Date(startDate),
      $lte: toEndDate(endDate),
    },
    status: TRANSACTION_STATUSES.COMPLETED,
  };

  if (transactionType) match.transactionType = transactionType;

  return Transaction.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amountCents' },
        count: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'category',
      },
    },
    { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        _id: 1,
        total: 1,
        count: 1,
        'category.name': 1,
        'category.color': 1,
        'category.icon': 1,
      },
    },
    { $sort: { total: -1 } },
  ]);
};

const sumByCategoryInRangeByCurrency = (
  userId,
  startDate,
  endDate,
  transactionType
) => {
  const match = {
    user: new mongoose.Types.ObjectId(userId),
    transactionDate: {
      $gte: new Date(startDate),
      $lte: toEndDate(endDate),
    },
    status: TRANSACTION_STATUSES.COMPLETED,
  };

  if (transactionType) match.transactionType = transactionType;

  return Transaction.aggregate([
    { $match: match },
    {
      $lookup: {
        from: 'accounts',
        let: {
          accountId: {
            $cond: [
              { $eq: ['$transactionType', TRANSACTION_TYPES.INCOME] },
              '$toAccount',
              '$fromAccount',
            ],
          },
        },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ['$_id', '$$accountId'] },
            },
          },
          {
            $project: {
              currency: 1,
            },
          },
        ],
        as: 'account',
      },
    },
    { $unwind: '$account' },
    {
      $group: {
        _id: {
          category: '$category',
          currency: '$account.currency',
        },
        total: { $sum: '$amountCents' },
        count: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: 'categories',
        localField: '_id.category',
        foreignField: '_id',
        as: 'category',
      },
    },
    {
      $unwind: {
        path: '$category',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        _id: '$_id.category',
        currency: '$_id.currency',
        total: 1,
        count: 1,
        'category.name': 1,
        'category.color': 1,
        'category.icon': 1,
      },
    },
    {
      $sort: {
        currency: 1,
        total: -1,
      },
    },
  ]);
};



const sumByAccountInRange = (userId, accountId, startDate, endDate) => {
  return Transaction.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        status: TRANSACTION_STATUSES.COMPLETED,
        transactionDate: {
          $gte: new Date(startDate),
          $lte: toEndDate(endDate),
        },
        $or: [
          { fromAccount: new mongoose.Types.ObjectId(accountId) },
          { toAccount:   new mongoose.Types.ObjectId(accountId) },
        ],
      },
    },
    {
      $group: {
        _id: '$transactionType',
        total: { $sum: '$amountCents' },
        count: { $sum: 1 },
      },
    },
  ]);
};

const monthlyTotalsByCurrency = (userId, months = 6) => {
  const since = new Date();
  since.setMonth(since.getMonth() - months);

  return Transaction.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        status: TRANSACTION_STATUSES.COMPLETED,
        transactionDate: { $gte: since },
      },
    },
    {
      $lookup: {
        from: 'accounts',
        let: {
          accountId: {
            $cond: [
              { $eq: ['$transactionType', TRANSACTION_TYPES.INCOME] },
              '$toAccount',
              '$fromAccount',
            ],
          },
        },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ['$_id', '$$accountId'] },
            },
          },
          {
            $project: {
              currency: 1,
            },
          },
        ],
        as: 'account',
      },
    },
    {
      $unwind: '$account',
    },
    {
      $group: {
        _id: {
          year: { $year: '$transactionDate' },
          month: { $month: '$transactionDate' },
          type: '$transactionType',
          currency: '$account.currency',
        },
        total: { $sum: '$amountCents' },
        count: { $sum: 1 },
      },
    },
    {
      $sort: {
        '_id.year': 1,
        '_id.month': 1,
        '_id.currency': 1,
        '_id.type': 1,
      },
    },
  ]);
};

const countByAccount = async (accountId) =>
  Transaction.countDocuments({
    $or: [{ fromAccount: accountId }, { toAccount: accountId }],
  });

const countByCategory = async (categoryId) =>
  Transaction.countDocuments({ category: categoryId });

const countByUserSince = async (userId, since) =>
  Transaction.countDocuments({
    user: userId,
    transactionDate: { $gte: new Date(since) },
  });

const create = (data, options = {}) => new Transaction(data).save(options);

const createMany = (dataArray) => Transaction.insertMany(dataArray);

const save = (transaction) => transaction.save();

const updateById = (id, data, options = {}) => {
  const filter = { _id: id };
  if (options.expectedUpdatedAt) filter.updatedAt = options.expectedUpdatedAt;

  return Transaction.findOneAndUpdate(filter, data, {
    new: true,
    runValidators: true,
    session: options.session,
  });
};

const deleteById = (id, options = {}) => {
  const filter = { _id: id };
  if (options.expectedUpdatedAt) filter.updatedAt = options.expectedUpdatedAt;
  return Transaction.findOneAndDelete(filter, { session: options.session });
};

const deleteAllByUser = (userId) => Transaction.deleteMany({ user: userId });

const deleteByAccount = (accountId) =>
  Transaction.deleteMany({
    $or: [{ fromAccount: accountId }, { toAccount: accountId }],
  });

export default {
  findById,
  findByIdAndUser,
  findByUserAndReferenceNumber,
  findByIdWithDetails,
  findByUser,
  countByUser,
  findRecentByUser,
  findByAccount,
  findByCategory,
  findByDateRange,
  sumByTypeInRange,
  sumByTypeInRangeByCurrency,
  sumByCategoryInRangeByCurrency,
  sumByCategoryInRange,
  sumByAccountInRange,
  
  monthlyTotalsByCurrency,
  countByAccount,
  countByCategory,
  countByUserSince,
  create,
  createMany,
  save,
  updateById,
  deleteById,
  deleteAllByUser,
  deleteByAccount,
};