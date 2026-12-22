import { createRequire } from 'node:module';
import path from 'node:path';

export const VERSIONS = ['2.28.0', '4.2.1'] as const;
export type Version = (typeof VERSIONS)[number];

export interface Duration {
  years?: number;
  months?: number;
  days?: number;
  hours?: number;
  minutes?: number;
  seconds?: number;
}

type DateInput = Date | number | string;

/** The functions used by the tests. Both versions are installed side by side (package.json). */
export interface DateFns {
  intervalToDuration(interval: { start: DateInput; end: DateInput }): Duration;
  differenceInYears(later: DateInput, earlier: DateInput): number;
  differenceInMilliseconds(later: DateInput, earlier: DateInput): number;
}

const load = createRequire(path.join(__dirname, 'date-fns.ts'));

export const packageName = (version: Version) => `date-fns-${version}`;
export const loadDateFns = (version: Version) => load(packageName(version)) as DateFns;
export const loadSubpath = (version: Version) => load(`${packageName(version)}/intervalToDuration`) as unknown;
export const installedVersion = (version: Version) =>
  (load(`${packageName(version)}/package.json`) as { version: string }).version;
