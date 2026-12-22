import type { Duration } from './date-fns';

/** The units that are not zero, e.g. {"days":1,"hours":1}. Makes 2.28.0 and 4.2.1 comparable. */
export function describeDuration(duration: Duration): string {
  return JSON.stringify(Object.fromEntries(Object.entries(duration).filter(([, value]) => value !== 0)));
}

/**
 * Length of a duration in seconds, with a day of 24 hours. Years and months have no fixed length,
 * so a duration that uses them no longer tells how long the booking was.
 */
export function elapsedSeconds(duration: Duration): number | 'unknown: uses years or months' {
  const { years = 0, months = 0, days = 0, hours = 0, minutes = 0, seconds = 0 } = duration;
  if (years !== 0 || months !== 0) return 'unknown: uses years or months';
  return ((days * 24 + hours) * 60 + minutes) * 60 + seconds;
}
