import { loadSubpath } from '../support/date-fns';
import { expect, test } from '../support/fixtures';

// Differences between the versions that can break code using intervalToDuration. These tests document
// how each version behaves. They do not say that the behaviour is right for the Booking Service.
const start = new Date('2021-06-15T10:00:00Z');
const end = new Date('2021-06-15T10:45:00Z');
const invalid = new Date('invalid');
const units = { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };

test.describe('date-fns 2.28.0', () => {
  test.use({ version: '2.28.0' });

  test('returns all units, also when they are zero', ({ dateFns }) => {
    expect(dateFns.intervalToDuration({ start, end })).toStrictEqual({ ...units, minutes: 45 });
    expect(dateFns.intervalToDuration({ start, end: start })).toStrictEqual(units);
  });

  test('returns a positive duration when the end is before the start', ({ dateFns }) => {
    expect(dateFns.intervalToDuration({ start: end, end: start })).toStrictEqual({ ...units, minutes: 45 });
  });

  test('throws on an invalid date', ({ dateFns }) => {
    expect(() => dateFns.intervalToDuration({ start: invalid, end })).toThrow(RangeError);
    expect(() => dateFns.intervalToDuration({ start, end: invalid })).toThrow(RangeError);
  });

  test('throws on ISO strings', ({ dateFns }) => {
    expect(() => dateFns.intervalToDuration({ start: start.toISOString(), end: end.toISOString() })).toThrow(RangeError);
  });

  test('require of date-fns/intervalToDuration returns the function itself', () => {
    expect(typeof loadSubpath('2.28.0')).toBe('function');
  });
});

test.describe('date-fns 4.2.1', () => {
  test.use({ version: '4.2.1' });

  test('leaves out units that are zero', ({ dateFns }) => {
    expect(dateFns.intervalToDuration({ start, end })).toStrictEqual({ minutes: 45 });
    expect(dateFns.intervalToDuration({ start, end: start })).toStrictEqual({});
  });

  test('returns a negative duration when the end is before the start', ({ dateFns }) => {
    expect(dateFns.intervalToDuration({ start: end, end: start })).toStrictEqual({ minutes: -45 });
  });

  test('returns an empty duration for an invalid date, without an error', ({ dateFns }) => {
    expect(dateFns.intervalToDuration({ start: invalid, end })).toStrictEqual({});
    expect(dateFns.intervalToDuration({ start, end: invalid })).toStrictEqual({});
  });

  test('accepts ISO strings', ({ dateFns }) => {
    expect(dateFns.intervalToDuration({ start: start.toISOString(), end: end.toISOString() })).toStrictEqual({ minutes: 45 });
  });

  test('require of date-fns/intervalToDuration returns an object with the function', () => {
    expect(loadSubpath('4.2.1')).toEqual({ intervalToDuration: expect.any(Function) });
  });
});
