# Understand the project before submitting

## The data path

The user enters an ID. app.js validates it and calls api.js. The API sends a GET_BY_KEY request to the fixed JPDB HTTPS endpoint for COLLEGE-DB / PROJECT-TABLE. If found, the form enters edit mode. An explicit missing-record response enables create mode. Other failures leave details locked.

Save and Update first validate every field. A conditional SET request creates or updates the matching primary key. On success the form returns to idle. An unchanged update also returns to idle without a request. After an uncertain write, **Check stored record** reads the same ID to confirm the submitted values, let the user retry if the stored state is unchanged, or block retries if the stored record has changed independently.

## 75-second live walkthrough

| Time | Screen action | What to say |
| --- | --- | --- |
| 0–10 s | Open the live workspace after configuring the development token. | “Project Ledger stores a project name, assignee and two dates against a unique project ID in JsonPowerDB.” |
| 10–25 s | Enter a fresh synthetic ID, look it up, and point to the enabled Save action and locked ID. | “The app looks up the ID first. This one is available, so it opens a new record.” |
| 25–40 s | Fill the four details and save. Show the success message and cleared form. | “Save creates the record and puts the cursor back on Project ID.” |
| 40–55 s | Reload, reconnect off-record or pause the recording while entering the token, then look up the same ID. | “The same record comes back from COLLEGE-DB after reload.” |
| 55–75 s | Change the assignee, update, then look up the ID again. | “The existing record uses Update. The second lookup shows the new assignee persisted.” |

Use a fresh synthetic ID and test data. Keep the connection dialog, token and request logs outside the recording. To show the interface without a development account, use the separate create and edit sample links and describe the results as temporary browser data.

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
