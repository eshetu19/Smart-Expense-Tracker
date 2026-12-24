import test from 'node:test';
import assert from 'node:assert/strict';
import UserSettings from '../../src/models/UserSettings.js';

test('quiet hours crossing midnight include late night and early morning', () => {
  const settings = new UserSettings({
    quietHoursEnabled: true,
    quietHoursStart: '22:00',
    quietHoursEnd: '07:00',
  });

  assert.equal(settings.isQuietHours(22 * 60), true);
  assert.equal(settings.isQuietHours(23 * 60 + 30), true);
  assert.equal(settings.isQuietHours(6 * 60 + 59), true);
  assert.equal(settings.isQuietHours(7 * 60), false);
  assert.equal(settings.isQuietHours(12 * 60), false);
});

test('quiet hours within one day use a half-open interval', () => {
  const settings = new UserSettings({
    quietHoursEnabled: true,
    quietHoursStart: '09:00',
    quietHoursEnd: '17:00',
  });

  assert.equal(settings.isQuietHours(9 * 60), true);
  assert.equal(settings.isQuietHours(16 * 60 + 59), true);
  assert.equal(settings.isQuietHours(17 * 60), false);
  assert.equal(settings.isQuietHours(8 * 60 + 59), false);
});

test('disabled quiet hours never suppress notifications', () => {
  const settings = new UserSettings({
    quietHoursEnabled: false,
    quietHoursStart: '22:00',
    quietHoursEnd: '07:00',
  });

  assert.equal(settings.isQuietHours(23 * 60), false);
});
