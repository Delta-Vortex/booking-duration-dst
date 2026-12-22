# Bug Reports - Booking duration (QA-008)

| Bug ID | Title | Severity | Affected timezones |
|---|---|---|---|
| BUG-001 | Wrong duration when the local clock is turned back during the booking | High | Oslo, Los Angeles |
| BUG-002 | Hour lost or added when a booking of a day or longer crosses a clock change | High | Oslo, Los Angeles |
| BUG-003 | Elapsed time is lost for bookings of a month or longer | Medium | All, also UTC |

**Environment:** `intervalToDuration` in date-fns 2.28.0 and 4.2.1, Node.js 22.24.0, tested on 2026-12-22

**Status:** all open. **Reproducibility:** always, in both versions

The timezone is that of the process that does the calculation, not that of the booking. Severity is a proposal: it assumes that the duration is shown to customers or used for prices.

BUG-001 is an error in date-fns. BUG-002 and BUG-003 follow from what the function is made for: it counts calendar units, while the requirement is elapsed time.

## BUG-001 - Wrong duration when the local clock is turned back during the booking

**Severity:** High

**Steps to reproduce**

1. Start Node.js with `TZ=America/Los_Angeles`.
2. Call `intervalToDuration` with start `2021-11-07T08:25:50.904Z` and end `2021-11-07T09:11:45.563Z`.

**Expected:** 45 minutes 54 seconds

**Actual**

| Version | Result |
|---|---|
| 2.28.0 | 1 year, 11 months, 699 days, 33551 hours, 4026134 minutes, 483136085 seconds |
| 4.2.1 | -1 year, 11 months, 30 days, 24 hours, 45 minutes, 54 seconds |

**Scope:** Bookings shorter than one hour whose end has an earlier local time than their start. All 66 such bookings in a sweep of 2304 around each autumn change are wrong. The other 2238 are correct. The spring change has no such bookings.

**Root cause:** `differenceInYears` returns -1 instead of 0. See the [investigation report](INVESTIGATION-REPORT.md#root-cause). Upstream: [date-fns #2993](https://github.com/date-fns/date-fns/issues/2993), open on 2026-12-22.

**Tests:** LA-01, LA-02, OSL-01, OSL-02, the two sweeps where the clock runs backwards, the two root cause tests

## BUG-002 - Hour lost or added when a booking of a day or longer crosses a clock change

**Severity:** High. The result looks normal, so nobody notices the error.

**Steps to reproduce**

1. Start Node.js with `TZ=America/Los_Angeles`.
2. Call `intervalToDuration` with start `2021-11-06T19:00:00Z` and end `2021-11-07T20:00:00Z` (noon to noon, 25 hours).
3. Repeat with `2021-03-13T20:00:00Z` and `2021-03-14T19:00:00Z` (noon to noon, 23 hours).

**Expected:** 25 hours and 23 hours

**Actual:** `1 day` for both. A booking of 69 hours over three nights in autumn returns 2 days 20 hours (68 hours).

**Cause:** The function counts a calendar day as one day, also when that day has 23 or 25 hours.

**Tests:** LA-07, LA-08, LA-10, OSL-07, OSL-08, OSL-10

## BUG-003 - Elapsed time is lost for bookings of a month or longer

**Severity:** Medium. Lower if the service does not accept bookings of this length.

**Steps to reproduce**

1. Call `intervalToDuration` with start `2021-01-01T12:00:00Z` and end `2021-02-01T12:00:00Z` (744 hours).
2. Repeat with `2021-02-01T12:00:00Z` and `2021-03-01T12:00:00Z` (672 hours).

**Expected:** Two different durations, 744 hours and 672 hours

**Actual:** `1 month` for both, in every timezone

**Cause:** A month has no fixed length, so the elapsed time cannot be recovered from the result.

**Tests:** MON-01, MON-02
