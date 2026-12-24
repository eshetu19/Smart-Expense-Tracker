import mongoose from 'mongoose';
import config from '../src/config/index.js';
import * as models from '../src/models/index.js';

mongoose.set('autoIndex', false);

const summarizeIndex = (index) => ({
  name: index.name,
  key: index.key,
  unique: index.unique ?? false,
  sparse: index.sparse ?? false,
  partialFilterExpression: index.partialFilterExpression ?? null,
  expireAfterSeconds: index.expireAfterSeconds ?? null,
});

const countDuplicateGroups = async (collection, groupId, match = {}) => {
  const result = await collection
    .aggregate([
      { $match: match },
      { $group: { _id: groupId, count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
      { $count: 'groups' },
    ])
    .toArray();

  return result[0]?.groups ?? 0;
};

const run = async () => {
  try {
    await mongoose.connect(config.db.uri, {
      ...config.db.options,
      autoIndex: false,
    });

    const db = mongoose.connection.db;
    const existingCollections = new Set(
      (await db.listCollections({}, { nameOnly: true }).toArray()).map(
        (collection) => collection.name
      )
    );

    const modelInventory = [];

    for (const [modelName, Model] of Object.entries(models)) {
      if (!Model?.schema || !Model?.collection) continue;

      const collectionName = Model.collection.collectionName;
      const exists = existingCollections.has(collectionName);
      const actualIndexes = exists
        ? await db.collection(collectionName).indexes()
        : [];
      const expectedIndexes = Model.schema.indexes().map(([key, options]) =>
        summarizeIndex({ key, ...options })
      );

      modelInventory.push({
        model: modelName,
        collection: collectionName,
        exists,
        documentCount: exists
          ? await db.collection(collectionName).countDocuments()
          : 0,
        expectedIndexes,
        actualIndexes: actualIndexes.map(summarizeIndex),
      });
    }

    const budgets = db.collection('budgets');
    const transactions = db.collection('transactions');
    const recurringTransactions = db.collection('recurringtransactions');
    const transactionTags = db.collection('transactiontags');
    const users = db.collection('users');
    const accounts = db.collection('accounts');
    const savingsContributions = db.collection('savingscontributions');

    const checks = {
      budgets: {
        missingCurrency: await budgets.countDocuments({
          currency: { $exists: false },
        }),
        nullOrEmptyCurrency: await budgets.countDocuments({
          $or: [{ currency: null }, { currency: '' }],
        }),
        invalidCurrency: await budgets.countDocuments({
          currency: { $exists: true, $nin: [null, ''], $not: /^[A-Z]{3}$/ },
        }),
        missingOrInvalidAmountCents: await budgets.countDocuments({
          $or: [
            { amountCents: { $exists: false } },
            { amountCents: null },
            { amountCents: { $lte: 0 } },
          ],
        }),
        duplicateActiveUniqueKeyGroups: await countDuplicateGroups(
          budgets,
          {
            user: '$user',
            category: { $ifNull: ['$category', null] },
            period: '$period',
            startDate: '$startDate',
            currency: '$currency',
          },
          { isActive: true }
        ),
        activeOverlapDocumentCount: 0,
      },
      recurringTransactions: {
        missingAmountCents: await recurringTransactions.countDocuments({
          amountCents: { $exists: false },
        }),
        missingExecutionLockField: await recurringTransactions.countDocuments({
          executionLockUntil: { $exists: false },
        }),
        activeDueWithUnexpiredLock: await recurringTransactions.countDocuments({
          isActive: true,
          nextExecutionDate: { $lte: new Date() },
          executionLockUntil: { $gt: new Date() },
        }),
      },
      transactions: {
        missingOrInvalidAmountCents: await transactions.countDocuments({
          $or: [
            { amountCents: { $exists: false } },
            { amountCents: null },
            { amountCents: { $lte: 0 } },
          ],
        }),
        duplicateUserReferenceGroups: await countDuplicateGroups(
          transactions,
          { user: '$user', referenceNumber: '$referenceNumber' },
          { referenceNumber: { $type: 'string', $ne: '' } }
        ),
      },
      transactionTags: {
        duplicateTransactionTagGroups: await countDuplicateGroups(
          transactionTags,
          { transaction: '$transaction', tag: '$tag' }
        ),
      },
      users: {
        duplicatePhoneNumberGroups: await countDuplicateGroups(
          users,
          { phoneNumber: '$phoneNumber' },
          { phoneNumber: { $type: 'string', $ne: '' } }
        ),
        explicitNullPhoneNumberCount: await users.countDocuments({
          phoneNumber: { $exists: true, $eq: null },
        }),
      },
      accounts: {
        missingCurrency: await accounts.countDocuments({
          currency: { $exists: false },
        }),
        invalidCurrency: await accounts.countDocuments({
          currency: { $exists: true, $nin: [null, ''], $not: /^[A-Z]{3}$/ },
        }),
      },
      savingsContributions: {
        duplicateTransactionGroups: await countDuplicateGroups(
          savingsContributions,
          { transaction: '$transaction' }
        ),
      },
    };

    const overlapResult = await budgets
      .aggregate([
        { $match: { isActive: true } },
        {
          $lookup: {
            from: 'budgets',
            let: {
              budgetId: '$_id',
              userId: '$user',
              categoryId: { $ifNull: ['$category', null] },
              currencyCode: '$currency',
              start: '$startDate',
              end: '$endDate',
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ['$isActive', true] },
                      { $eq: ['$user', '$$userId'] },
                      {
                        $eq: [
                          { $ifNull: ['$category', null] },
                          '$$categoryId',
                        ],
                      },
                      { $eq: ['$currency', '$$currencyCode'] },
                      { $ne: ['$_id', '$$budgetId'] },
                      { $lte: ['$startDate', '$$end'] },
                      { $gte: ['$endDate', '$$start'] },
                    ],
                  },
                },
              },
              { $limit: 1 },
            ],
            as: 'overlaps',
          },
        },
        { $match: { 'overlaps.0': { $exists: true } } },
        { $count: 'documents' },
      ])
      .toArray();

    checks.budgets.activeOverlapDocumentCount =
      overlapResult[0]?.documents ?? 0;

    process.stdout.write(
      JSON.stringify(
        {
          auditMode: 'read-only',
          databaseName: db.databaseName,
          generatedAt: new Date().toISOString(),
          modelInventory,
          checks,
        },
        null,
        2
      ) + '\n'
    );
  } catch (error) {
    process.stderr.write(`Database audit failed: ${error.message}\n`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
