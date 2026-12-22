export interface ElapsedDuration {
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * Proposed replacement for intervalToDuration in the Booking Service (docs/INVESTIGATION-REPORT.md).
 * Uses the timestamps only, so timezone and daylight saving cannot change the result.
 * Hours are not split into days: a 25-hour booking is { hours: 25, minutes: 0, seconds: 0 }.
 */
export function elapsedDuration(start: Date | number, end: Date | number): ElapsedDuration {
  const milliseconds = Number(end) - Number(start);
  if (!Number.isFinite(milliseconds)) throw new RangeError('Booking start or end is not a valid date');
  if (milliseconds < 0) throw new RangeError('Booking ends before it starts');

  const total = Math.floor(milliseconds / 1000);
  return { hours: Math.floor(total / 3600), minutes: Math.floor((total % 3600) / 60), seconds: total % 60 };
}
