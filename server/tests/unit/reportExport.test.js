import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import ReportExport from '../../src/models/ReportExport.js';
import { REPORT_TYPES, EXPORT_FORMATS } from '../../src/config/constants.js';

test('pending report exports validate before an output file exists', async () => {
  const report = new ReportExport({
    user: new mongoose.Types.ObjectId(),
    reportType: REPORT_TYPES.CASH_FLOW,
    exportFormat: EXPORT_FORMATS.CSV,
    fileName: 'cash_flow_2026-12-24.csv',
  });

  await assert.doesNotReject(report.validate());
  assert.equal(report.storageKey, null);
  assert.equal(report.status, 'PENDING');
});
