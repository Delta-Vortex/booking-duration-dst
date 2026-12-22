import { test as base } from '@playwright/test';
import { loadDateFns, VERSIONS, type DateFns, type Version } from './date-fns';
import { OBSERVED_ANNOTATION } from './failure-class';
import { inTimezone, TIMEZONES, type Timezone } from './timezone';

interface Fixtures {
  timezone: Timezone;
  version: Version;
  activeTimezone: void;
  dateFns: DateFns;
  /** Records what date-fns returned, for the report and for recognising known defects. */
  observe: (behaviour: string) => void;
}

export const test = base.extend<Fixtures>({
  timezone: ['UTC', { option: true }],
  version: ['2.28.0', { option: true }],
  activeTimezone: [async ({ timezone }, use) => inTimezone(timezone, () => use()), { auto: true }],
  dateFns: async ({ version }, use) => use(loadDateFns(version)),
  observe: async ({}, use, testInfo) =>
    use((behaviour) => testInfo.annotations.push({ type: OBSERVED_ANNOTATION, description: behaviour })),
});

export { expect } from '@playwright/test';

/** Declares the tests once for each combination of date-fns version and timezone. */
export function forEachCombination(declare: (version: Version, timezone: Timezone) => void): void {
  for (const version of VERSIONS) {
    for (const timezone of TIMEZONES) {
      test.describe(`date-fns ${version} in ${timezone}`, () => {
        test.use({ version, timezone });
        declare(version, timezone);
      });
    }
  }
}
