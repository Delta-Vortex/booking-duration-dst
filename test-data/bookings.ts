export interface Booking {
  id: string;
  title: string;
  start: string;
  end: string;
  /** Actual elapsed time, worked out by hand from the UTC timestamps. */
  expected: { hours: number; minutes: number; seconds: number };
}

const booking = (id: string, title: string, start: string, end: string, hours: number, minutes = 0, seconds = 0): Booking => ({
  id, title, start, end, expected: { hours, minutes, seconds },
});

/**
 * Clock changes in 2021, in UTC:
 *   Los Angeles  forward 14 March 10:00   back 7 November 09:00
 *   Oslo         forward 28 March 01:00   back 31 October 01:00
 */
export const dstBookings: Booking[] = [
  booking('LA-01', 'reported booking, 45 min 54 s across the change', '2021-11-07T08:25:50.904Z', '2021-11-07T09:11:45.563Z', 0, 45, 54),
  booking('LA-02', '20 min across the autumn change', '2021-11-07T08:50:00Z', '2021-11-07T09:10:00Z', 0, 20),
  booking('LA-03', '45 min just before the autumn change', '2021-11-07T08:10:00Z', '2021-11-07T08:55:00Z', 0, 45),
  booking('LA-04', '45 min just after the autumn change', '2021-11-07T09:10:00Z', '2021-11-07T09:55:00Z', 0, 45),
  booking('LA-05', '3 h across the autumn change', '2021-11-07T07:30:00Z', '2021-11-07T10:30:00Z', 3),
  booking('LA-06', '24 h across the autumn change', '2021-11-06T19:00:00Z', '2021-11-07T19:00:00Z', 24),
  booking('LA-07', '25 h, noon to noon, across the autumn change', '2021-11-06T19:00:00Z', '2021-11-07T20:00:00Z', 25),
  booking('LA-08', '69 h, three nights, across the autumn change', '2021-11-05T22:00:00Z', '2021-11-08T19:00:00Z', 69),
  booking('LA-09', '1 h across the spring change', '2021-03-14T09:30:00Z', '2021-03-14T10:30:00Z', 1),
  booking('LA-10', '23 h, noon to noon, across the spring change', '2021-03-13T20:00:00Z', '2021-03-14T19:00:00Z', 23),

  booking('OSL-01', '45 min 54 s across the autumn change', '2021-10-31T00:25:50.904Z', '2021-10-31T01:11:45.563Z', 0, 45, 54),
  booking('OSL-02', '20 min across the autumn change', '2021-10-31T00:50:00Z', '2021-10-31T01:10:00Z', 0, 20),
  booking('OSL-03', '45 min just before the autumn change', '2021-10-31T00:10:00Z', '2021-10-31T00:55:00Z', 0, 45),
  booking('OSL-04', '45 min just after the autumn change', '2021-10-31T01:10:00Z', '2021-10-31T01:55:00Z', 0, 45),
  booking('OSL-05', '3 h across the autumn change', '2021-10-30T23:30:00Z', '2021-10-31T02:30:00Z', 3),
  booking('OSL-06', '24 h across the autumn change', '2021-10-30T10:00:00Z', '2021-10-31T10:00:00Z', 24),
  booking('OSL-07', '25 h, noon to noon, across the autumn change', '2021-10-30T10:00:00Z', '2021-10-31T11:00:00Z', 25),
  booking('OSL-08', '69 h, three nights, across the autumn change', '2021-10-29T13:00:00Z', '2021-11-01T10:00:00Z', 69),
  booking('OSL-09', '1 h across the spring change', '2021-03-28T00:30:00Z', '2021-03-28T01:30:00Z', 1),
  booking('OSL-10', '23 h, noon to noon, across the spring change', '2021-03-27T11:00:00Z', '2021-03-28T10:00:00Z', 23),
];

export const normalBookings: Booking[] = [
  booking('NOR-01', 'zero length', '2021-06-15T10:00:00Z', '2021-06-15T10:00:00Z', 0),
  booking('NOR-02', '999 ms, rounded down to 0 s', '2021-06-15T10:00:00.000Z', '2021-06-15T10:00:00.999Z', 0),
  booking('NOR-03', '45 min', '2021-06-15T10:00:00Z', '2021-06-15T10:45:00Z', 0, 45),
  booking('NOR-04', '2 h 30 min', '2021-06-15T10:00:00Z', '2021-06-15T12:30:00Z', 2, 30),
  booking('NOR-05', '25 h without a clock change', '2021-06-15T10:00:00Z', '2021-06-16T11:00:00Z', 25),
  booking('NOR-06', '20 h, one night', '2021-06-15T14:00:00Z', '2021-06-16T10:00:00Z', 20),
  booking('NOR-07', '116 h, five nights', '2021-06-10T13:00:00Z', '2021-06-15T09:00:00Z', 116),
  booking('NOR-08', '22 h across the end of a month', '2021-01-31T21:00:00Z', '2021-02-01T19:00:00Z', 22),
  booking('NOR-09', '46 h across 29 February', '2024-02-28T21:00:00Z', '2024-03-01T19:00:00Z', 46),
  booking('NOR-10', '22 h 30 min across New Year', '2021-12-31T21:00:00Z', '2022-01-01T19:30:00Z', 22, 30),
  booking('NOR-11', '696 h, 29 days', '2021-06-10T13:00:00Z', '2021-07-09T13:00:00Z', 696),
];

/** Same calendar length, different elapsed time. */
export const monthBookings: Booking[] = [
  booking('MON-01', '744 h, January', '2021-01-01T12:00:00Z', '2021-02-01T12:00:00Z', 744),
  booking('MON-02', '672 h, February', '2021-02-01T12:00:00Z', '2021-03-01T12:00:00Z', 672),
];

export const allBookings = [...dstBookings, ...normalBookings, ...monthBookings];
export const secondsOf = ({ expected: e }: Booking) => (e.hours * 60 + e.minutes) * 60 + e.seconds;
