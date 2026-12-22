export const TIMEZONES = ['UTC', 'Europe/Oslo', 'America/Los_Angeles'] as const;
export type Timezone = (typeof TIMEZONES)[number];

export const ENVIRONMENT_PREFIX = 'environment problem:';

/** Minutes behind UTC (Date#getTimezoneOffset), before and after the autumn changes of 2021. */
const OFFSETS: Record<Timezone, { summer: number; winter: number }> = {
  UTC: { summer: 0, winter: 0 },
  'Europe/Oslo': { summer: -120, winter: -60 },
  'America/Los_Angeles': { summer: 420, winter: 480 },
};

/**
 * Runs the callback with the process in the given timezone. Without the check, a computer that
 * ignores TZ would run every test in its own timezone and the results would mean nothing.
 */
export async function inTimezone(timezone: Timezone, callback: () => Promise<void>): Promise<void> {
  const before = process.env.TZ;
  process.env.TZ = timezone;
  try {
    const summer = new Date('2021-07-01T12:00:00Z').getTimezoneOffset();
    const winter = new Date('2021-12-01T12:00:00Z').getTimezoneOffset();
    const expected = OFFSETS[timezone];
    if (summer !== expected.summer || winter !== expected.winter) {
      throw new Error(`${ENVIRONMENT_PREFIX} timezone ${timezone} is not active (offsets ${summer}/${winter})`);
    }
    await callback();
  } finally {
    if (before === undefined) delete process.env.TZ;
    else process.env.TZ = before;
  }
}
