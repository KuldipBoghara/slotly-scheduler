import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generateSlots, isSlotStart } from './slots.js';

const at = (time: string) => new Date(`2030-01-15T${time}:00.000Z`);
const starts = (slots: { startAt: Date }[]) => slots.map((s) => s.startAt.toISOString().slice(11, 16));

const window = { startAt: at('10:00'), endAt: at('12:15') };
const dayStart = at('00:00');
const dayEnd = at('23:59');

test('splits a window into 30-minute slots from its start, dropping a short remainder', () => {
  assert.deepEqual(starts(generateSlots([window], new Set(), dayStart, dayEnd)), ['10:00', '10:30', '11:00', '11:30']);
});

test('hides booked slots', () => {
  const booked = new Set([at('10:30').getTime()]);
  assert.deepEqual(starts(generateSlots([window], booked, dayStart, dayEnd)), ['10:00', '11:00', '11:30']);
});

test('keeps only slots starting inside [from, to)', () => {
  assert.deepEqual(starts(generateSlots([window], new Set(), at('10:15'), at('11:30'))), ['10:30', '11:00']);
});

test('merges and sorts several windows', () => {
  const windows = [{ startAt: at('14:00'), endAt: at('14:30') }, window];
  assert.deepEqual(starts(generateSlots(windows, new Set(), dayStart, dayEnd)), ['10:00', '10:30', '11:00', '11:30', '14:00']);
});

test('isSlotStart accepts only aligned slots that fit in the window', () => {
  assert.equal(isSlotStart(window, at('11:30')), true);
  assert.equal(isSlotStart(window, at('10:15')), false);
  assert.equal(isSlotStart(window, at('12:00')), false); // would end after 12:15
  assert.equal(isSlotStart(window, at('09:30')), false);
});
