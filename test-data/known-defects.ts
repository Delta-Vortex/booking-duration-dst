import type { Version } from '../support/date-fns';
import { REGISTERED_ANNOTATION } from '../support/failure-class';
import type { Timezone } from '../support/timezone';

/**
 * Confirmed defects (docs/BUG-REPORTS.md). Their tests keep the normal assertions and FAIL while the
 * defect exists. The wrong result is registered exactly: any other wrong result is a new failure.
 * When a test passes, re-test the defect and remove its entry here.
 */
export const bugs = {
  'BUG-001': 'Wrong duration when the local clock is turned back during the booking',
  'BUG-002': 'Hour lost or added when a booking of a day or longer crosses a clock change',
  'BUG-003': 'Elapsed time is lost for bookings of a month or longer',
} as const;

type BugId = keyof typeof bugs;
export const KNOWN_DEFECT_TAG = '@known-defect';

/** Test details for a test that fails because of a known defect. */
export function knownDefect(bug: BugId, returned: string) {
  return {
    tag: KNOWN_DEFECT_TAG,
    annotation: [
      { type: 'issue', description: `${bug}: ${bugs[bug]}` },
      { type: REGISTERED_ANNOTATION, description: returned },
    ],
  };
}

interface Entry {
  bug: BugId;
  timezones: readonly Timezone[];
  returned: string | Record<Version, string>;
}

const LA = ['America/Los_Angeles'] as const;
const OSLO = ['Europe/Oslo'] as const;
const ALL = ['UTC', ...OSLO, ...LA] as const;

const clockTurnedBack45min = {
  '2.28.0': '{"years":1,"months":11,"days":699,"hours":33551,"minutes":4026134,"seconds":483136085}',
  '4.2.1': '{"years":-1,"months":11,"days":30,"hours":24,"minutes":45,"seconds":54}',
};
const clockTurnedBack20min = {
  '2.28.0': '{"years":1,"months":11,"days":699,"hours":33551,"minutes":4026160,"seconds":483139200}',
  '4.2.1': '{"years":-1,"months":11,"days":30,"hours":24,"minutes":20}',
};

/** Result of intervalToDuration for each affected booking (test-data/bookings.ts). */
const register: Record<string, Entry> = {
  'LA-01': { bug: 'BUG-001', timezones: LA, returned: clockTurnedBack45min },
  'LA-02': { bug: 'BUG-001', timezones: LA, returned: clockTurnedBack20min },
  'OSL-01': { bug: 'BUG-001', timezones: OSLO, returned: clockTurnedBack45min },
  'OSL-02': { bug: 'BUG-001', timezones: OSLO, returned: clockTurnedBack20min },

  'LA-07': { bug: 'BUG-002', timezones: LA, returned: '{"days":1}' },
  'LA-08': { bug: 'BUG-002', timezones: LA, returned: '{"days":2,"hours":20}' },
  'LA-10': { bug: 'BUG-002', timezones: LA, returned: '{"days":1}' },
  'OSL-07': { bug: 'BUG-002', timezones: OSLO, returned: '{"days":1}' },
  'OSL-08': { bug: 'BUG-002', timezones: OSLO, returned: '{"days":2,"hours":20}' },
  'OSL-10': { bug: 'BUG-002', timezones: OSLO, returned: '{"days":1}' },

  'MON-01': { bug: 'BUG-003', timezones: ALL, returned: '{"months":1}' },
  'MON-02': { bug: 'BUG-003', timezones: ALL, returned: '{"months":1}' },
};

/** Details for the test of one booking: empty unless the combination has a known defect. */
export function defectDetails(bookingId: string, version: Version, timezone: Timezone) {
  const entry = register[bookingId];
  if (!entry || !entry.timezones.includes(timezone)) return {};
  return knownDefect(entry.bug, typeof entry.returned === 'string' ? entry.returned : entry.returned[version]);
}
