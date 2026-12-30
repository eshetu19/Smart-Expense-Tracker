
import crypto from 'crypto';
import reportExportRepository from '../repositories/reportExport.repository.js';
import budgetRepository from '../repositories/budget.repository.js';
import transactionService from './transaction.service.js';
import budgetService from './budget.service.js';
import savingsGoalService from './savingsGoal.service.js';
import fileService from './file.service.js';
import notificationService from './notification.service.js';
import logger from '../utils/logger.js';
import ApiError from '../utils/ApiError.js';
import config from '../config/index.js';
import {
  REPORT_TYPES,
  EXPORT_FORMATS,
  NOTIFICATION_TYPES,
  TRANSACTION_TYPES,
  GOAL_STATUSES,
} from '../config/constants.js';


const formatCents = (cents, currency = 'ETB') => {
  return `${(cents / 100).toFixed(2)} ${currency}`;
};

const formatDate = (date) => {
  return new Date(date).toISOString().split('T')[0];
};

const csvEscape = (value) => {
  if (value === null || value === undefined) return '';
  const raw = String(value);
  const str = /^[\t\r ]*[=+\-@]/.test(raw) ? `'${raw}` : raw;
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};


const buildPdf = (title, lines) => {
  const toPdfText = (value) =>
    String(value).normalize('NFKD').replace(/[^\x20-\x7E]/g, '?');

  const wrapLine = (value, maxLength = 95) => {
    const text = toPdfText(value);
    if (!text) return [''];

    const wrapped = [];
    for (let index = 0; index < text.length; index += maxLength) {
      wrapped.push(text.slice(index, index + maxLength));
    }
    return wrapped;
  };

  const safeTitle = toPdfText(title);
  const safeLines = lines.flatMap((line) => wrapLine(line));
  const linesPerPage = 44;
  const pageLines = [];

  for (let index = 0; index < safeLines.length; index += linesPerPage) {
    pageLines.push(safeLines.slice(index, index + linesPerPage));
  }

  if (pageLines.length === 0) pageLines.push([]);

  const escapePdfText = (value) => value.replace(/[()\\]/g, '\\$&');
  const pageContents = pageLines.map((page, pageIndex) => {
    const commands = [
      'BT',
      '/F1 12 Tf',
      '20 800 Td',
      '(' + escapePdfText(pageIndex === 0 ? safeTitle : safeTitle + ' (continued)') + ') Tj',
      '/F1 9 Tf',
    ];

    page.forEach((line) => {
      commands.push('0 -16 Td (' + escapePdfText(line) + ') Tj');
    });

    commands.push('ET');
    return commands.join('\n');
  });

  const pageCount = pageContents.length;
  const fontObjectNumber = 3 + pageCount * 2;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [' +
      pageContents.map((_, index) => (3 + index * 2) + ' 0 R').join(' ') +
      '] /Count ' + pageCount + ' >>',
  ];

  pageContents.forEach((content, index) => {
    const pageObjectNumber = 3 + index * 2;
    const contentObjectNumber = pageObjectNumber + 1;

    objects.push(
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ' +
        contentObjectNumber +
        ' 0 R /Resources << /Font << /F1 ' +
        fontObjectNumber +
        ' 0 R >> >> >>'
    );
    objects.push(
      '<< /Length ' +
        Buffer.byteLength(content, 'ascii') +
        ' >>\nstream\n' +
        content +
        '\nendstream'
    );
  });

  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');

  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, 'ascii'));
    pdf += (index + 1) + ' 0 obj\n' + object + '\nendobj\n';
  });

  const xrefOffset = Buffer.byteLength(pdf, 'ascii');
  pdf += 'xref\n0 ' + (objects.length + 1) + '\n';
  pdf += '0000000000 65535 f \n';
  offsets.forEach((offset) => {
    pdf += String(offset).padStart(10, '0') + ' 00000 n \n';
  });
  pdf +=
    'trailer\n<< /Size ' +
    (objects.length + 1) +
    ' /Root 1 0 R >>\nstartxref\n' +
    xrefOffset +
    '\n%%EOF';

  return Buffer.from(pdf, 'ascii');
};


const createRequest = async (userId, data) => {
  const supportedTypes = [
    REPORT_TYPES.CATEGORY_BREAKDOWN,
    REPORT_TYPES.MONTHLY_SUMMARY,
    REPORT_TYPES.CASH_FLOW,
  ];
  if (!supportedTypes.includes(data.reportType)) {
    throw ApiError.badRequest('Unsupported report type');
  }
  if (![EXPORT_FORMATS.PDF, EXPORT_FORMATS.CSV].includes(data.exportFormat)) {
    throw ApiError.badRequest('Only PDF and CSV exports are supported');
  }

  validateFilters(data.reportType, data.filters);

  const storageKey = `${userId}/${data.reportType}_${Date.now()}_${crypto
    .randomUUID()
    .slice(0, 8)}`;

  const ext =
    data.exportFormat === EXPORT_FORMATS.CSV
      ? 'csv'
      : data.exportFormat === EXPORT_FORMATS.XLSX
      ? 'xlsx'
      : 'pdf';
  const fileName = `${data.reportType}_${formatDate(new Date())}.${ext}`;

  const report = await reportExportRepository.create({
    user: userId,
    reportType: data.reportType,
    exportFormat: data.exportFormat,
    fileName,
    storageKey,
    filters: data.filters ?? null,
    status: 'PENDING',
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return serializeReportMetadata(report);
};

const serializeReportMetadata = (report) => {
  const result = report.toObject ? report.toObject() : { ...report };
  delete result.storageKey;
  result.downloadUrl =
    result.status === 'COMPLETED'
      ? `${config.app.apiPrefix}/reports/${result._id}/download`
      : null;
  return result;
};


const validateFilters = (reportType, filters) => {
  if (!filters) {
    throw ApiError.badRequest('Report filters are required');
  }
  if (!filters.startDate || !filters.endDate) {
    throw ApiError.badRequest('startDate and endDate are required');
  }
  const start = new Date(filters.startDate);
  const end = new Date(filters.endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw ApiError.badRequest('Invalid date format');
  }
  if (end < start) {
    throw ApiError.badRequest('endDate must be on or after startDate');
  }

  if (reportType === REPORT_TYPES.CATEGORY_BREAKDOWN) {
    if (
      filters.transactionType &&
      !['INCOME', 'EXPENSE'].includes(filters.transactionType)
    ) {
      throw ApiError.badRequest('transactionType must be INCOME or EXPENSE');
    }
  }
};


const generate = async (reportId) => {
  const existing = await reportExportRepository.findById(reportId);
  if (!existing) throw ApiError.notFound('Report not found');
  if (existing.status === 'COMPLETED') return existing;

  const staleBefore = new Date(Date.now() - 15 * 60 * 1000);
  const report = await reportExportRepository.claimForProcessing(
    reportId,
    staleBefore
  );
  if (!report) return await reportExportRepository.findById(reportId);

  let generatedFilePath = null;

  try {
    const userId = report.user;
    const filters = report.filters || {};

    let body;
    if (report.reportType === REPORT_TYPES.MONTHLY_SUMMARY) {
      body = await buildMonthlySummary(userId, filters);
    } else if (report.reportType === REPORT_TYPES.CATEGORY_BREAKDOWN) {
      body = await buildCategoryBreakdown(userId, filters);
    } else if (report.reportType === REPORT_TYPES.CASH_FLOW) {
      body = await buildCashFlow(userId, filters);
    } else {
      throw ApiError.badRequest(`Unsupported report type: ${report.reportType}`);
    }

    const buffer = serializeReport(report, body);

    const fakeFile = {
      originalname: report.fileName,
      mimetype:
        report.exportFormat === EXPORT_FORMATS.CSV
          ? 'text/csv'
          : report.exportFormat === EXPORT_FORMATS.XLSX
          ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          : 'application/pdf',
      size: buffer.length,
      buffer,
    };
    const fileMeta = await fileService.saveFile(fakeFile, {
      folder: 'reportExports',
    });
    generatedFilePath = fileMeta.filePath;

    const completedReport = await reportExportRepository.updateById(reportId, {
      storageKey: generatedFilePath,
      status: 'COMPLETED',
    });

    if (!completedReport) {
      throw ApiError.notFound('Report was removed before generation completed');
    }

    generatedFilePath = null;

    notificationService
      .create({
        user: userId,
        title: 'Report ready',
        message: `Your ${report.reportType
          .toLowerCase()
          .replace(/_/g, ' ')} report is ready to download.`,
        notificationType: NOTIFICATION_TYPES.SYSTEM,
        relatedEntity: { entityType: null, entityId: null },
      })
      .catch((err) => {
        logger.error('Failed to notify report ready', {
          reportId: String(reportId),
          error: err.message,
        });
      });

    return await reportExportRepository.findById(reportId);
  } catch (err) {
    logger.error('Report generation failed', {
      reportId: String(reportId),
      error: err.message,
    });
    if (generatedFilePath) {
      try {
        await fileService.deleteFile(generatedFilePath);
      } catch (cleanupError) {
        logger.error('Failed to clean up incomplete report export file', {
          reportId: String(reportId),
          error: cleanupError.message,
        });
      }
    }

    try {
      await reportExportRepository.updateStatus(reportId, 'FAILED');
    } catch (statusError) {
      logger.error('Failed to update report status after generation error', {
        reportId: String(reportId),
        error: statusError.message,
      });
    }
    throw err;
  }
};


const buildCurrencySummaries = (rows) => {
  const summaries = new Map();

  for (const row of rows) {
    const currency = row._id.currency ?? 'UNKNOWN';
    if (!summaries.has(currency)) {
      summaries.set(currency, {
        currency,
        income: { total: 0, count: 0 },
        expense: { total: 0, count: 0 },
      });
    }

    const summary = summaries.get(currency);
    if (row._id.type === TRANSACTION_TYPES.INCOME) {
      summary.income = { total: row.total, count: row.count };
    } else if (row._id.type === TRANSACTION_TYPES.EXPENSE) {
      summary.expense = { total: row.total, count: row.count };
    }
  }

  return Array.from(summaries.values()).map((summary) => ({
    ...summary,
    netCents: summary.income.total - summary.expense.total,
  }));
};

const buildMonthlySummary = async (userId, filters) => {
  const { startDate, endDate } = filters;
  const groupedTotals = await transactionService.summaryByTypeByCurrency(
    userId,
    startDate,
    endDate
  );
  const currencies = buildCurrencySummaries(groupedTotals);

  return {
    title: `Monthly Summary (${formatDate(startDate)} – ${formatDate(endDate)})`,
    sections: [
      {
        heading: 'Overview by currency',
        headers: ['Currency', 'Total income', 'Income transactions', 'Total expenses', 'Expense transactions', 'Net'],
        rows: currencies.map((item) => [
          item.currency,
          formatCents(item.income.total, item.currency),
          String(item.income.count),
          formatCents(item.expense.total, item.currency),
          String(item.expense.count),
          formatCents(item.netCents, item.currency),
        ]),
      },
    ],
  };
};

const buildCategoryBreakdown = async (userId, filters) => {
  const { startDate, endDate, transactionType } = filters;

  const rows = await transactionService.summaryByCategoryByCurrency(
    userId,
    startDate,
    endDate,
    transactionType || null
  );

  const dataRows = rows.map((row) => [
    row.category?.name ?? 'Uncategorized',
    String(row.count),
    formatCents(row.total, row.currency),
  ]);

  return {
    title: `Category Breakdown (${formatDate(startDate)} – ${formatDate(endDate)})`,
    sections: [
      {
        heading: transactionType
          ? `${transactionType} by category`
          : 'By category',
        headers: ['Category', 'Transactions', 'Total'],
        rows: dataRows,
      },
    ],
  };
};

const buildCashFlow = async (userId, filters) => {
  const { startDate, endDate } = filters;
  const groupedTotals = await transactionService.summaryByTypeByCurrency(
    userId,
    startDate,
    endDate
  );
  const currencies = buildCurrencySummaries(groupedTotals);

  return {
    title: `Cash Flow (${formatDate(startDate)} – ${formatDate(endDate)})`,
    sections: [
      {
        heading: 'Cash flow by currency',
        headers: ['Currency', 'Money in', 'Money out', 'Net cash flow', 'Status'],
        rows: currencies.map((item) => [
          item.currency,
          formatCents(item.income.total, item.currency),
          formatCents(item.expense.total, item.currency),
          formatCents(item.netCents, item.currency),
          item.netCents >= 0 ? 'Positive' : 'Negative',
        ]),
      },
    ],
  };
};


const serializeReport = (report, body) => {
  if (report.exportFormat === EXPORT_FORMATS.CSV) {
    return serializeCsv(body);
  }
  if (report.exportFormat === EXPORT_FORMATS.XLSX) {
    throw ApiError.badRequest('XLSX export is not currently supported');
  }
  return serializePdf(body);
};

const serializeCsv = (body) => {
  const lines = [];
  body.sections.forEach((section) => {
    lines.push(section.heading);
    if (section.headers) lines.push(section.headers.map(csvEscape).join(','));
    section.rows.forEach((row) => lines.push(row.map(csvEscape).join(',')));
    lines.push('');
  });
  return Buffer.from(lines.join('\n'), 'utf8');
};

const serializePdf = (body) => {
  const lines = [];
  body.sections.forEach((section) => {
    lines.push('');
    lines.push(`== ${section.heading} ==`);
    if (section.headers) lines.push(section.headers.join(' | '));
    section.rows.forEach((row) => lines.push(row.join(' | ')));
  });
  return buildPdf(body.title, lines);
};


const getById = async (reportId, userId) => {
  const report = await reportExportRepository.findByIdAndUser(reportId, userId);
  if (!report) throw ApiError.notFound('Report not found');
  return serializeReportMetadata(report);
};


const getDownloadFile = async (reportId, userId) => {
  const report = await reportExportRepository.findByIdAndUser(reportId, userId);

  if (!report) throw ApiError.notFound('Report not found');

  if (report.status !== 'COMPLETED' || !report.storageKey) {
    throw ApiError.conflict('Report is not ready for download');
  }

  const file = await fileService.getFile(report.storageKey);

  const mimeType =
    report.exportFormat === EXPORT_FORMATS.CSV
      ? 'text/csv'
      : 'application/pdf';

  return {
    stream: file.stream,
    fileName: report.fileName,
    mimeType: file.contentType || mimeType,
    size: file.size,
  };
};


const list = async (userId, options = {}) => {
  const page = Math.max(1, parseInt(options.page, 10) || 1);
  const limit = Math.min(Math.max(1, parseInt(options.limit, 10) || 20), 100);

  const [items, total] = await Promise.all([
    reportExportRepository.findByUser(userId, { ...options, page, limit }),
    reportExportRepository.countByUser(userId, options),
  ]);

  return {
    items: items.map(serializeReportMetadata),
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


const remove = async (reportId, userId) => {
  const report = await reportExportRepository.findByIdAndUser(reportId, userId);
  if (!report) throw ApiError.notFound('Report not found');

  if (report.storageKey) {
    await fileService.deleteFile(report.storageKey);
  }

  await reportExportRepository.deleteByIdAndUser(reportId, userId);
  return { message: 'Report deleted' };
};


const processPending = async () => {
  const staleBefore = new Date(Date.now() - 15 * 60 * 1000);
  const pending = await reportExportRepository.findPending(staleBefore);
  let processed = 0;
  let failed = 0;

  for (const report of pending) {
    try {
      await generate(report._id);
      processed++;
    } catch (err) {
      failed++;
      logger.error('Failed to process pending report', {
        reportId: String(report._id),
        error: err.message,
      });
    }
  }

  return { processed, failed, total: pending.length };
};



const dashboard = async (userId) => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
    23,
    59,
    59
  );

  const [
    groupedTotals,
    recentTransactions,
    activeBudgets,
    activeGoals,
  ] = await Promise.all([
    transactionService.summaryByTypeByCurrency(
      userId,
      monthStart,
      monthEnd
    ),
    transactionService.recent(userId, 5),
    budgetService.getActive(userId),
    savingsGoalService.list(userId, {
      status: GOAL_STATUSES.ACTIVE,
    }),
  ]);

  const currencyMap = new Map();

  for (const row of groupedTotals) {
    const currency = row._id.currency;

    if (!currencyMap.has(currency)) {
      currencyMap.set(currency, {
        currency,
        income: { total: 0, count: 0 },
        expense: { total: 0, count: 0 },
      });
    }

    const summary = currencyMap.get(currency);

    if (row._id.type === TRANSACTION_TYPES.INCOME) {
      summary.income = {
        total: row.total,
        count: row.count,
      };
    }

    if (row._id.type === TRANSACTION_TYPES.EXPENSE) {
      summary.expense = {
        total: row.total,
        count: row.count,
      };
    }
  }

  const currencies = Array.from(currencyMap.values()).map((summary) => ({
    ...summary,
    netCents: summary.income.total - summary.expense.total,
  }));

  return {
    period: {
      startDate: monthStart,
      endDate: monthEnd,
    },
    currencies,
    recentTransactions,
    activeBudgetsCount: activeBudgets.length,
    activeGoalsCount: activeGoals.length,
  };
};



const incomeExpense = async (userId, startDate, endDate) => {
  const groupedTotals = await transactionService.summaryByTypeByCurrency(
    userId,
    startDate,
    endDate
  );

  return {
    startDate,
    endDate,
    currencies: buildCurrencySummaries(groupedTotals),
  };
};


const categoryBreakdown = async (
  userId,
  startDate,
  endDate,
  transactionType = null
) => {
  const items = await transactionService.summaryByCategoryByCurrency(
    userId,
    startDate,
    endDate,
    transactionType
  );

  return {
    startDate,
    endDate,
    transactionType: transactionType || null,
    items,
  };
};




const accountSummary = async (userId, accountId, startDate, endDate) => {
  const items = await transactionService.summaryByAccount(
    userId,
    accountId,
    startDate,
    endDate
  );
  return {
    accountId,
    startDate,
    endDate,
    items,
  };
};


const monthlySummary = async (userId, months = 6) => {
  const items = await transactionService.monthlyTotalsByCurrency(
    userId,
    months
  );

  return { months, items };
};


const cashFlow = async (userId, startDate, endDate) => {
  const groupedTotals = await transactionService.summaryByTypeByCurrency(
    userId,
    startDate,
    endDate
  );
  const currencies = buildCurrencySummaries(groupedTotals);

  return {
    startDate,
    endDate,
    currencies: currencies.map((item) => ({
      currency: item.currency,
      moneyIn: item.income.total,
      moneyOut: item.expense.total,
      netCents: item.netCents,
      isPositive: item.netCents >= 0,
      transactionCount: item.income.count + item.expense.count,
    })),
  };
};


const budgetPerformance = async (userId) => {
  const budgets = await budgetRepository.findActiveForDate(userId, new Date());

  const items = await Promise.all(
    budgets.map(async (budget) => {
      const spend = await budgetService.getSpend(budget, userId);
      const percentUsed =
        budget.amountCents > 0
          ? Math.round((spend.totalCents / budget.amountCents) * 100)
          : 0;

      return {
        budgetId: budget._id,
        name: budget.name,
        category: budget.category,
        currency: budget.currency,
        amountCents: budget.amountCents,
        spentCents: spend.totalCents,
        remainingCents: Math.max(0, budget.amountCents - spend.totalCents),
        percentUsed,
        isOverBudget: spend.totalCents > budget.amountCents,
        isAlert: percentUsed >= budget.alertPercentage,
      };
    })
  );

  return { items };
};


const savingsProgress = async (userId) => {
  const goals = await savingsGoalService.list(userId, {
    status: GOAL_STATUSES.ACTIVE,
  });
  return { items: goals };
};


export default {
  
  createRequest,
  generate,
  getById,
  getDownloadFile,
  list,
  remove,
  processPending,
  
  dashboard,
  incomeExpense,
  categoryBreakdown,
  accountSummary,
  monthlySummary,
  cashFlow,
  budgetPerformance,
  savingsProgress,
};