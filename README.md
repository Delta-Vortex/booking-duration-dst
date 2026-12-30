# Booking Duration DST Tests

Tests for QA-008: wrong booking durations around daylight saving changes. They run `intervalToDuration` from [date-fns](https://github.com/date-fns/date-fns) 2.28.0 (current) and 4.2.1 (candidate) in UTC, Europe/Oslo and America/Los_Angeles, with [Playwright Test](https://playwright.dev/) as test runner. No browser is needed.

- [Investigation report and upgrade recommendation](docs/INVESTIGATION-REPORT.md)
- [Bug reports](docs/BUG-REPORTS.md)

## Setup

Requires [Node.js](https://nodejs.org/) 22 or newer and Git.

```bash
git clone https://github.com/Delta-Vortex/booking-duration-dst.git
cd booking-duration-dst
npm ci
```

## Running the tests

| Command | What it does |
|---|---|
| `npm run test:regression` | Everything except known defects. Must pass |
| `npm run test:known-defects` | Tests that fail because of a documented defect |
| `npm test` | Both. Fails while known defects are open |
| `npx playwright test -g "4.2.1 in America"` | One combination of version and timezone |
| `npx playwright test -g "LA-01"` | One booking in all combinations |
| `npm run report` | Open the HTML report of the last run |
| `npm run typecheck` | Check the TypeScript code |

On Windows, use `npm.cmd` and `npx.cmd` if PowerShell blocks scripts.

The timezone of the computer does not matter: every test sets its own and fails as an environment problem if it does not become active.

## Project structure

```
src/          Proposed elapsed time calculation
support/      Both date-fns versions, timezone switch, fixtures, failure classes
test-data/    Bookings with hand-calculated durations, register of known defects
tests/        intervalToDuration, proposed calculation, upgrade differences, checks of the test setup
reporters/    Lists every failure with its class
docs/         Investigation report, bug reports
```

## Known defects

Tests of confirmed defects keep their normal assertions and fail while the defect exists. `test-data/known-defects.ts` registers the exact wrong result. Any other wrong result is reported as a new failure. When such a test passes, the summary asks for a re-test.

## Continuous integration

`.github/workflows/duration-tests.yml` runs on every push and pull request to `main`, and on demand.

| Job | Expected result |
|---|---|
| `regression` | Green. A failure needs investigation: application defect, test defect or environment problem |
| `known-defects` | Red while documented defects are open |
