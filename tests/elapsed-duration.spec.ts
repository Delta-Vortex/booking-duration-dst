import { elapsedDuration } from '../src/elapsed-duration';
import { expect, forEachCombination, test } from '../support/fixtures';
import { TIMEZONES } from '../support/timezone';
import { allBookings } from '../test-data/bookings';
import { clockChanges, sweep, SWEEP_SIZE } from '../test-data/sweep';

// The proposed calculation. It does not use date-fns, so it only has to be tested per timezone.
for (const timezone of TIMEZONES) {
  test.describe(`elapsedDuration in ${timezone}`, () => {
    test.use({ timezone });

    for (const booking of allBookings) {
      test(`${booking.id} ${booking.title}`, () => {
        expect(elapsedDuration(new Date(booking.start), new Date(booking.end))).toEqual(booking.expected);
        expect(elapsedDuration(Date.parse(booking.start), Date.parse(booking.end))).toEqual(booking.expected);
      });
    }

    for (const [name, change] of Object.entries(clockChanges)) {
      test(`sweep ${name}`, () => {
        const bookings = sweep(change.at);
        expect(bookings.length).toBe(SWEEP_SIZE);
        const wrong = bookings.filter((b) => {
          const { hours, minutes, seconds } = elapsedDuration(b.start, b.end);
          return hours * 60 + minutes !== b.minutes || minutes > 59 || seconds !== 0;
        });
        expect(wrong).toEqual([]);
      });
    }

    test('rejects a booking that ends before it starts', () => {
      expect(() => elapsedDuration(new Date('2021-06-15T11:00:00Z'), new Date('2021-06-15T10:00:00Z'))).toThrow(
        'Booking ends before it starts',
      );
    });

    test('rejects an invalid date', () => {
      const valid = new Date('2021-06-15T10:00:00Z');
      expect(() => elapsedDuration(new Date('invalid'), valid)).toThrow('not a valid date');
      expect(() => elapsedDuration(valid, new Date('invalid'))).toThrow('not a valid date');
    });
  });
}

// The date-fns function that would also meet the requirement.
forEachCombination(() => {
  test('differenceInMilliseconds is the elapsed time of every booking', ({ dateFns }) => {
    for (const { id, start, end } of allBookings) {
      const actual = dateFns.differenceInMilliseconds(new Date(end), new Date(start));
      expect(actual, id).toBe(Date.parse(end) - Date.parse(start));
    }
  });
});
