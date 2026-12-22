/**
 * Every booking of 5 to 240 minutes (5-minute steps) that starts within two hours of a clock change.
 * 48 start times x 48 lengths = 2304 bookings per change.
 */
export interface SweepBooking {
  start: Date;
  end: Date;
  minutes: number;
}

export const SWEEP_SIZE = 2304;

export const clockChanges = {
  'Los Angeles autumn': { at: '2021-11-07T09:00:00Z', timezone: 'America/Los_Angeles', back: true },
  'Los Angeles spring': { at: '2021-03-14T10:00:00Z', timezone: 'America/Los_Angeles', back: false },
  'Oslo autumn': { at: '2021-10-31T01:00:00Z', timezone: 'Europe/Oslo', back: true },
  'Oslo spring': { at: '2021-03-28T01:00:00Z', timezone: 'Europe/Oslo', back: false },
} as const;

export function sweep(changeAt: string): SweepBooking[] {
  const first = Date.parse(changeAt) - 120 * 60_000;
  const bookings: SweepBooking[] = [];
  for (let offset = 0; offset < 240; offset += 5) {
    for (let minutes = 5; minutes <= 240; minutes += 5) {
      const start = first + offset * 60_000;
      bookings.push({ start: new Date(start), end: new Date(start + minutes * 60_000), minutes });
    }
  }
  return bookings;
}

/** True when the wall clock shows an earlier time at the end of the booking than at its start. */
export function clockRunsBackwards({ start, end }: SweepBooking): boolean {
  const wallClock = (d: Date) =>
    Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds());
  return wallClock(end) < wallClock(start);
}
