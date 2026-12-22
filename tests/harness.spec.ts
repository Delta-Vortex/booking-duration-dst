import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { installedVersion, packageName } from '../support/date-fns';
import { classifyFailure } from '../support/failure-class';
import { expect, forEachCombination, test } from '../support/fixtures';
import { dstBookings } from '../test-data/bookings';

// Checks of the test setup itself: a wrong version or an inactive timezone would make every result meaningless.
forEachCombination((version, timezone) => {
  test('uses the intended date-fns version', () => {
    expect(installedVersion(version)).toBe(version);
  });

  // The tests switch the timezone inside a running process. A service has it from the start.
  test('gives the same result as a process started in this timezone', ({ dateFns }) => {
    const script = `
      const { intervalToDuration } = require(${JSON.stringify(packageName(version))});
      const bookings = JSON.parse(process.argv[1]);
      console.log(JSON.stringify(bookings.map(([s, e]) => intervalToDuration({ start: new Date(s), end: new Date(e) }))));`;
    const bookings = dstBookings.map((b) => [b.start, b.end]);
    const output = execFileSync(process.execPath, ['-e', script, JSON.stringify(bookings)], {
      cwd: path.join(__dirname, '..'),
      env: { ...process.env, TZ: timezone, NODE_OPTIONS: '' },
      encoding: 'utf8',
    });
    const here = bookings.map(([s, e]) => dateFns.intervalToDuration({ start: new Date(s), end: new Date(e) }));
    expect(JSON.parse(output)).toEqual(here);
  });
});

test.describe('failure classes', () => {
  const failedCheck = 'Error: elapsed seconds\n\nexpect(received).toBe(expected)';

  test('only the registered wrong result counts as a known defect', () => {
    expect(classifyFailure([failedCheck], '{"days":1}', '{"days":1}')).toBe('known defect');
    expect(classifyFailure([failedCheck], '{"days":1}', '{"days":2}')).toBe('new failure');
    expect(classifyFailure([failedCheck], undefined, '{"days":1}')).toBe('new failure');
    expect(classifyFailure([failedCheck, failedCheck], '{"days":1}', '{"days":1}')).toBe('new failure');
  });

  test('environment and automation problems are not reported as defects', () => {
    expect(classifyFailure(['Error: environment problem: timezone UTC is not active'], 'x', 'x')).toBe('environment');
    expect(classifyFailure(['TypeError: x is not a function'], 'x', 'x')).toBe('automation');
  });
});
