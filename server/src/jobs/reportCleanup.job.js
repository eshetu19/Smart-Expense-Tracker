import cron from 'node-cron';
import reportExportRepository from '../repositories/reportExport.repository.js';
import fileService from '../services/file.service.js';
import logger from '../utils/logger.js';

const SCHEDULE = '0 3 * * *';

let task = null;

const run = async () => {
  try {
    const expired = await reportExportRepository.findExpired(new Date());

    if (expired.length === 0) {
      return { success: true, result: { deleted: 0, failed: 0 } };
    }

    let deleted = 0;
    let failed = 0;

    for (const report of expired) {
      try {
        if (report.storageKey) {
          try {
            await fileService.deleteFile(report.storageKey);
          } catch (fileErr) {
            failed++;
            logger.warn('Failed to delete report file during cleanup', {
              reportId: String(report._id),
              error: fileErr.message,
            });
            continue;
          }
        }

        await reportExportRepository.deleteById(report._id);
        deleted++;
      } catch (err) {
        failed++;
        logger.error('Failed to clean up expired report', {
          reportId: String(report._id),
          error: err.message,
        });
      }
    }

    const result = { total: expired.length, deleted, failed };
    logger.info('Report cleanup job completed', result);
    return { success: failed === 0, result };
  } catch (err) {
    logger.error('Report cleanup job crashed', {
      error: err.message,
      stack: err.stack,
    });
    return { success: false };
  }
};

const start = () => {
  if (task) return;
  task = cron.schedule(SCHEDULE, run, {
    timezone: 'Africa/Addis_Ababa',
    noOverlap: true,
  });
  logger.info('Report cleanup job scheduled', { schedule: SCHEDULE });
};

const stop = () => {
  if (task) {
    task.stop();
    task = null;
    logger.info('Report cleanup job stopped');
  }
};

export default { start, stop, run };
