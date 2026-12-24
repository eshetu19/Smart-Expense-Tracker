import mongoose from 'mongoose';
import config from '../src/config/index.js';

mongoose.set('autoIndex', false);

const DATABASE_NAME = 'smart_expense_tracker';
const APPLY = process.argv.includes('--apply');
const CONFIRMATION = `--confirm-database=${DATABASE_NAME}`;

const budgetIndexKey = {
  user: 1,
  category: 1,
  period: 1,
  startDate: 1,
  currency: 1,
};

const isValidCurrency = (value) =>
  typeof value === 'string' && /^[A-Z]{3}$/.test(value);

const getBudgetCurrency = async (db, budget) => {
  const settings = await db.collection('usersettings').findOne(
    { user: budget.user },
    { projection: { preferredCurrency: 1 } }
  );

  const accountCurrencies = await db.collection('accounts').distinct(
    'currency',
    { user: budget.user }
  );

  const normalizedCurrencies = [...new Set(accountCurrencies)];

  if (
    !isValidCurrency(settings?.preferredCurrency) ||
    normalizedCurrencies.length !== 1 ||
    normalizedCurrencies[0] !== settings.preferredCurrency
  ) {
    throw new Error(
      `Cannot safely infer currency for budget ${budget._id}. Settings and account currencies must agree on one valid currency.`
    );
  }

  return settings.preferredCurrency;
};

const findDuplicateActiveBudgets = (budgets) => {
  const groups = new Map();

  for (const budget of budgets) {
    if (budget.isActive !== true) continue;

    const key = JSON.stringify([
      String(budget.user),
      budget.category ? String(budget.category) : null,
      budget.period,
      budget.startDate ? new Date(budget.startDate).toISOString() : null,
      budget.currency,
    ]);

    groups.set(key, (groups.get(key) ?? 0) + 1);
  }

  return [...groups.entries()]
    .filter(([, count]) => count > 1)
    .map(([key, count]) => ({ key: JSON.parse(key), count }));
};

const findDuplicateTransactionTags = async (collection) =>
  collection
    .aggregate([
      {
        $group: {
          _id: { transaction: '$transaction', tag: '$tag' },
          count: { $sum: 1 },
        },
      },
      { $match: { count: { $gt: 1 } } },
      { $limit: 1 },
    ])
    .toArray();

const migrateBudgetIndexes = async (collection) => {
  const indexes = await collection.indexes();

  for (const index of indexes) {
    const keys = Object.keys(index.key);
    const isLegacyBudgetIndex =
      index.unique === true &&
      keys.length === 4 &&
      keys.every((key, position) =>
        key === ['user', 'category', 'period', 'startDate'][position]
      );

    const isIncorrectCurrencyIndex =
      keys.length === 5 &&
      keys.every((key, position) =>
        key === ['user', 'category', 'period', 'startDate', 'currency'][position]
      ) &&
      !(
        index.unique === true &&
        JSON.stringify(index.partialFilterExpression) ===
          JSON.stringify({ isActive: true })
      );

    if (isLegacyBudgetIndex || isIncorrectCurrencyIndex) {
      await collection.dropIndex(index.name);
    }
  }

  await collection.createIndex(budgetIndexKey, {
    name: 'user_1_category_1_period_1_startDate_1_currency_1',
    unique: true,
    partialFilterExpression: { isActive: true },
  });
};

const migrateTtlIndex = async (db, collectionName) => {
  const collection = db.collection(collectionName);
  const indexes = await collection.indexes();
  const expiresAtIndex = indexes.find(
    (index) =>
      index.key?.expiresAt === 1 &&
      Object.keys(index.key).length === 1
  );

  if (!expiresAtIndex) {
    await collection.createIndex(
      { expiresAt: 1 },
      { name: 'expiresAt_1', expireAfterSeconds: 0 }
    );
    return;
  }

  if (expiresAtIndex.expireAfterSeconds !== 0) {
    await collection.dropIndex(expiresAtIndex.name);
    await collection.createIndex(
      { expiresAt: 1 },
      { name: 'expiresAt_1', expireAfterSeconds: 0 }
    );
  }
};

const migrateTransactionTagIndex = async (collection) => {
  const indexes = await collection.indexes();

  for (const index of indexes) {
    if (Object.hasOwn(index.key, 'trnasaction')) {
      await collection.dropIndex(index.name);
    }
  }

  await collection.createIndex(
    { transaction: 1, tag: 1 },
    { name: 'transaction_1_tag_1', unique: true }
  );
};

const run = async () => {
  try {
    await mongoose.connect(config.db.uri, {
      ...config.db.options,
      autoIndex: false,
    });

    const db = mongoose.connection.db;

    if (APPLY && db.databaseName !== DATABASE_NAME) {
      throw new Error(
        `Refusing to apply migration to "${db.databaseName}". Expected "${DATABASE_NAME}".`
      );
    }

    if (APPLY && !process.argv.includes(CONFIRMATION)) {
      throw new Error(
        `Applying changes requires the explicit flag ${CONFIRMATION}.`
      );
    }

    const budgetsCollection = db.collection('budgets');
    const budgets = await budgetsCollection.find({}).toArray();
    const currencyBackfills = [];

    for (const budget of budgets) {
      if (isValidCurrency(budget.currency)) continue;

      const currency = await getBudgetCurrency(db, budget);
      currencyBackfills.push({
        id: budget._id,
        currency,
        originalCurrency: budget.currency,
        currencyExists: Object.hasOwn(budget, 'currency'),
      });
      budget.currency = currency;
    }

    const duplicateBudgets = findDuplicateActiveBudgets(budgets);

    if (duplicateBudgets.length > 0) {
      throw new Error(
        `Budget migration blocked by duplicate active keys: ${JSON.stringify(duplicateBudgets)}`
      );
    }

    const transactionTagsCollection = db.collection('transactiontags');
    const duplicateTags = await findDuplicateTransactionTags(
      transactionTagsCollection
    );

    if (duplicateTags.length > 0) {
      throw new Error(
        'Transaction-tag migration blocked by duplicate transaction/tag pairs.'
      );
    }

    const plan = {
      mode: APPLY ? 'apply' : 'dry-run',
      databaseName: db.databaseName,
      budgetCurrencyBackfills: currencyBackfills.map(({ id, currency }) => ({
        id: String(id),
        currency,
      })),
      budgetIndexes: [
        'Drop obsolete unique indexes that omit currency or lack the active-only filter.',
        'Create the unique active-budget index including currency.',
      ],
      tokenTtlIndexes: [
        'emailverificationtokens.expiresAt -> expireAfterSeconds: 0',
        'passwordresettokens.expiresAt -> expireAfterSeconds: 0',
        'refreshtokens.expiresAt -> expireAfterSeconds: 0',
      ],
      transactionTagIndexes: [
        'Drop the misspelled trnasaction compound index.',
        'Ensure a unique transaction + tag compound index exists.',
      ],
      preservedIndexes: [
        'reportexports.expiresAt remains a non-TTL index so the cleanup job can remove stored files before deleting records.',
      ],
    };

    if (!APPLY) {
      process.stdout.write(JSON.stringify(plan, null, 2) + '\n');
      return;
    }

    for (const {
      id,
      currency,
      originalCurrency,
      currencyExists,
    } of currencyBackfills) {
      const originalCurrencyFilter = currencyExists
        ? { currency: originalCurrency }
        : { currency: { $exists: false } };

      const result = await budgetsCollection.updateOne(
        { _id: id, ...originalCurrencyFilter },
        { $set: { currency } }
      );

      if (result.matchedCount !== 1) {
        throw new Error(
          `Budget ${id} changed during migration. Rerun the dry-run audit before applying again.`
        );
      }
    }

    await migrateBudgetIndexes(budgetsCollection);

    await migrateTtlIndex(db, 'emailverificationtokens');
    await migrateTtlIndex(db, 'passwordresettokens');
    await migrateTtlIndex(db, 'refreshtokens');

    await migrateTransactionTagIndex(transactionTagsCollection);

    process.stdout.write(
      JSON.stringify({ ...plan, completed: true }, null, 2) + '\n'
    );
  } catch (error) {
    process.stderr.write(`Database migration failed: ${error.message}\n`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
