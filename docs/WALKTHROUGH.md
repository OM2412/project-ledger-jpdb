# Understand the project before submitting

## The data path

The user enters an ID. app.js validates it and calls api.js. The API sends a GET_BY_KEY request to the fixed JPDB HTTPS endpoint for COLLEGE-DB / PROJECT-TABLE. If found, the form enters edit mode. An explicit missing-record response enables create mode. Other failures leave details locked.

Save and Update first validate every field. A conditional SET request creates or updates the matching primary key. On success the form returns to idle. On failure it keeps the user's values and gives a recovery instruction.

## Five things to explain in your own words

1. Why the primary key is locked after lookup: prevents the loaded record and submitted ID from drifting apart.
2. Why a generic error is not treated as a new record: network/authentication failures do not prove absence.
3. Why a timed-out write is uncertain: the server may have applied it before the client stopped waiting.
4. Why the browser token is not a production secret boundary: any user of that browser page can inspect its requests; memory-only storage reduces persistence but does not make it invisible.
5. Why the demo is separate: a local example should never be presented as a successful database write.

## Study sequence

1. Watch the course's developer-account, token and database concepts lessons.
2. Practice PUT, GET_BY_KEY, UPDATE and REMOVE in the provided learning environment using disposable records.
3. Learn asynchronous HTTP calls and form control states.
4. Read domain.js and run its tests; then inspect api.js and request tests.
5. Run the local demo; then perform actual live tests with your account.
6. Complete the course quizzes yourself. Study concepts and practice examples first.
7. Publish code and update the README with real observations, then reply to HR.

## Before publishing

Make one change you understand and can explain (for example, improve an error label after testing). Keep AI assistance transparent if asked. Do not claim sole unaided authorship, claim course completion from viewing pages, or present local mocks as live evidence.
