# Investigation Report - QA-008

Incorrect booking duration during daylight saving transition. Tested on 2026-12-22 on Linux (Node.js 22.24.0), on Windows 11 and in GitHub Actions.

## Conclusion

**Do not approve the upgrade to date-fns 4.2.1 as the fix for this issue.** The reported booking is wrong in both versions, and all three defects found exist in both.

Instead:

1. **Fix:** calculate the duration from the timestamps, as in [`src/elapsed-duration.ts`](../src/elapsed-duration.ts). It is correct for every tested booking in all three timezones and needs no upgrade.
2. **Until the fix is released:** if the service does not run in UTC, setting `TZ=UTC` for its process avoids BUG-001 and BUG-002, but not BUG-003. Check first what else in the service depends on local time.
3. **Upgrade:** treat it as a separate change with its own code review. It contains [breaking changes](#upgrade-differences) for code that uses `intervalToDuration`.

## Reported booking

Start `2021-11-07T08:25:50.904Z`, end `2021-11-07T09:11:45.563Z`. Actual elapsed time: 45 min 54 s.

| Timezone of the process | 2.28.0 | 4.2.1 |
|---|---|---|
| UTC | Correct | Correct |
| Europe/Oslo | Correct | Correct |
| America/Los_Angeles | 1 year, 11 months, 699 days, ... | -1 year, 11 months, 30 days, 24 h, 45 min, 54 s |

The issue is not limited to Los Angeles. The same kind of booking on 31 October 2021 fails in the same way in Europe/Oslo.

**UTC timestamps do not prevent it.** date-fns converts them to the local time of the process. The error therefore only occurs if the calculation runs in a timezone with daylight saving. The timezone of the Booking Service must be checked.

## Root cause

`intervalToDuration` first calls `differenceInYears`. That function moves both dates to the year 1584 with `setFullYear(1584)`, which keeps the local clock time, and compares them again.

| | UTC | Los Angeles |
|---|---|---|
| Start | 08:25:50 | 01:25:50 (summer time) |
| End | 09:11:45 | 01:11:45 (winter time) |

In 1584 there is no summer time to tell the two apart, so the end appears to be 14 minutes before the start. The function subtracts a year and returns -1 instead of 0. All later steps continue from a start date one year off.

**Confirmed:** with that one line changed to `setUTCFullYear` in a local copy of 4.2.1, all 8 BUG-001 tests on 4.2.1 passed and no other result changed. This was only a diagnosis. The author of the upstream issue reports that this change breaks three date-fns tests.

Upstream: [date-fns #2993](https://github.com/date-fns/date-fns/issues/2993), open since March 2022 with the same timestamps. In a separate check, 4.4.0 (latest) and 5.0.0-alpha.0 returned the same wrong result for the reported booking. These versions are not in the test suite.

## Defects

| Bug | Summary | 2.28.0 | 4.2.1 |
|---|---|---|---|
| [BUG-001](BUG-REPORTS.md) | Wrong duration when the local clock is turned back during the booking | Open | Open |
| [BUG-002](BUG-REPORTS.md) | A booking of 25 or 23 hours, noon to noon, is returned as 1 day | Open | Open |
| [BUG-003](BUG-REPORTS.md) | 744 hours and 672 hours are both returned as 1 month | Open | Open |

BUG-002 matters for the fix: a date-fns version that only corrects BUG-001 would still not meet the requirement.

## Upgrade differences

Results of `intervalToDuration` for the same input:

| Input | 2.28.0 | 4.2.1 | Risk |
|---|---|---|---|
| 45 minutes | All units, zeros included | `{ minutes: 45 }` | Text shows `undefined`, sums become `NaN` |
| Invalid date | `RangeError` | `{}` | Bad data is no longer noticed |
| End before start | Positive duration | Negative duration | Wrong order becomes visible as negative values |
| ISO strings | `RangeError` | Accepted | Low |
| `require('date-fns/intervalToDuration')` | The function | An object with the function | Import fails when called |

The changelog of versions 3 and 4 lists more breaking changes, for example rounding and TypeScript types.

## Test results

| Suite | Passed | Failed |
|---|---|---|
| Regression | 345 | 0 |
| Known defects | 0 | 40 |

The 40 failures are 20 per version, all with the registered wrong result. No new, environment or automation failures.

| Failures per combination | 2.28.0 | 4.2.1 |
|---|---|---|
| UTC | 2 | 2 |
| Europe/Oslo | 9 | 9 |
| America/Los_Angeles | 9 | 9 |

**Checks of the tests themselves**

- Each combination is compared with a process that was started in that timezone. The results are the same.
- Changing the proposed calculation to local time made 20 of its tests fail.
- Without the timezone switch, the tests report an environment problem.
- A different wrong result from date-fns is reported as a new failure, not as the known defect.

**Runs**

| Environment | Regression | Known defects |
|---|---|---|
| Linux, Node.js 22.24.0 | 345 passed | 40 failed |
| Windows 11 | 345 passed | 40 failed |
| GitHub Actions, ubuntu-latest, Node.js 22, [run #1](https://github.com/Delta-Vortex/booking-duration-dst/actions/runs/51042084306) | 345 passed, job green | 40 failed, job red as expected |

The `known-defects` job stays red while the defects are open.

## Acceptance criteria

| Criterion | Status |
|---|---|
| Attempt to reproduce the reported issue | Done, reproduced |
| Investigate and document the root cause | Done |
| Verify behaviour on both versions | Done |
| Add automated regression coverage | Done |
| Verify UTC, Europe/Oslo and America/Los_Angeles | Done |
| Confirm normal booking durations | Done for bookings under a month. Longer ones fail, see BUG-003 |
| Recommendation on the upgrade | Do not approve as the fix |

## Limitations

The source of the Booking Service was not available. The tests cover the dependency, based on the information that the service calls `intervalToDuration` with UTC timestamps. Not verified:

- **Timezone of the service process.** It decides whether BUG-001 and BUG-002 can occur.
- **How the service uses the result.** The tests count a day as 24 hours, so `1 day 1 hour` passes as 25 hours. If the service must show "25 hours", `intervalToDuration` does not do that in any timezone. `elapsedDuration` does.
- **Effect on customers:** displayed text, prices, stored durations, and whether existing bookings need correction.
- **Other uses of date-fns** in the service that the upgrade could break.
- **The proposed calculation inside the service.** It is tested on its own only.

Cancellation deadlines based on calendar days are out of scope and must not use the elapsed time calculation without a separate decision.
