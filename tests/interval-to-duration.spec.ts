import { describeDuration, elapsedSeconds } from '../support/duration';
import { expect, forEachCombination, test } from '../support/fixtures';
import { allBookings, dstBookings, secondsOf } from '../test-data/bookings';
import { defectDetails, knownDefect } from '../test-data/known-defects';
import { clockChanges, clockRunsBackwards, sweep, SWEEP_SIZE } from '../test-data/sweep';

// What the Booking Service does today: intervalToDuration on two UTC timestamps.
// Requirement: the result is the actual elapsed time in every timezone.
forEachCombination((version, timezone) => {
  for (const booking of allBookings) {
    test(`${booking.id} ${booking.title}`, defectDetails(booking.id, version, timezone), ({ dateFns, observe }) => {
      const duration = dateFns.intervalToDuration({ start: new Date(booking.start), end: new Date(booking.end) });
      observe(describeDuration(duration));
      expect(elapsedSeconds(duration), 'elapsed seconds').toBe(secondsOf(booking));
    });
  }

  for (const [name, change] of Object.entries(clockChanges)) {
    const affected = change.back && change.timezone === timezone;

    test(`sweep ${name}: bookings where the clock does not run backwards`, ({ dateFns }) => {
      const bookings = sweep(change.at).filter((b) => !clockRunsBackwards(b));
      expect(bookings.length).toBe(affected ? SWEEP_SIZE - 66 : SWEEP_SIZE);
      const wrong = bookings.filter((b) => elapsedSeconds(dateFns.intervalToDuration(b)) !== b.minutes * 60);
      expect(wrong).toEqual([]);
    });

    if (affected) {
      test(`sweep ${name}: bookings where the clock runs backwards`, knownDefect('BUG-001', '66 of 66 wrong'), ({ dateFns, observe }) => {
        const bookings = sweep(change.at).filter(clockRunsBackwards);
        const wrong = bookings.filter((b) => elapsedSeconds(dateFns.intervalToDuration(b)) !== b.minutes * 60);
        observe(`${wrong.length} of ${bookings.length} wrong`);
        expect(wrong.length, 'wrong durations').toBe(0);
      });
    }
  }

  // Root cause of BUG-001: the first step of intervalToDuration.
  for (const id of ['LA-01', 'OSL-01']) {
    const booking = dstBookings.find((b) => b.id === id)!;
    const affected = timezone === (id === 'LA-01' ? 'America/Los_Angeles' : 'Europe/Oslo');
    test(`root cause: differenceInYears of ${id} is 0`, affected ? knownDefect('BUG-001', '-1') : {}, ({ dateFns, observe }) => {
      const years = dateFns.differenceInYears(new Date(booking.end), new Date(booking.start));
      observe(String(years));
      expect(years, 'full years').toBe(0);
    });
  }
});
