# Verification plan

## Automated

Run `npm test`. The suites verify calendar validation (including leap years), required fields, trimming, ID/length constraints, same-day deadlines, date ordering, state controls, request contracts, conditional writes, response parsing, token failure, malformed response handling, HTTP/network failure, timeout abort, demo isolation and duplicate rejection.

These are local tests, not live API benchmarks.

## Browser acceptance checklist

1. Load page: empty form; only ID enabled; Save/Update/Reset disabled; ID focused.
2. Toggle local demo: banner clearly states local-only. Lookup DEMO-101; fields populate; ID locks; Update/Reset enable and Save remains disabled.
3. Edit the sample and Update; form empties. Lookup again and verify the change.
4. Lookup NEW-101; Save/Reset enable. Submit empty fields, invalid dates and deadline-before-assignment; no writes occur.
5. Save valid values; reset occurs. Lookup again; same values return.
6. Reset in create and edit mode; all details clear and ID regains focus.
7. Keyboard-only: tab through settings/form, trigger lookup with Enter, read status, correct field errors, close settings with Escape. Confirm focus is visible.
8. Inspect at 390, 768 and 1440 CSS pixels. No horizontal page scroll, clipped buttons or overlapping labels.
9. Check switching demo/live clearly resets/discards unsaved form only after confirmation.
10. Confirm token is absent from localStorage/sessionStorage and no request sends it to any host except the fixed JPDB API.
11. Open the direct create demo. Save the prepared draft, reopen the ID and update one field. Reload and verify sample data resets to the seeded records.
12. Open the direct edit demo and select Update without changing values. Confirm focus returns to an empty Project ID field.
13. With a browser HTTP stub, drop the response before and after saving a record. Confirm a recheck allows a retry for the unchanged state and confirms the write if the submitted fields are stored. Repeat with a concurrent edit and verify the draft remains visible while Update is disabled.

## Live integration checklist

Use a test ID such as CHECK-20261210 and synthetic data only.

1. With an invalid development token, lookup must show an authentication error and not enable Save.
2. With a valid token, lookup absent ID. If the namespace does not yet exist, verify the actual API error is explicitly a missing namespace, not invalid-token or syntax.
3. Save; independently verify in the developer dashboard that COLLEGE-DB / PROJECT-TABLE contains the exact five fields.
4. Reload page, re-enter the token, look up ID and verify persistence.
5. Update assignee/deadline. Reload and re-query; verify persisted change.
6. Look up the same fresh synthetic ID in two authenticated tabs before either saves. Enter distinct assignees and attempt both saves. Verify the provider responses and use a fresh lookup to confirm the stored values.
7. Simulate a network interruption during Save or Update. Confirm the draft survives and writing is disabled. Reconnect and use **Check stored record** to confirm the write or allow a retry after reading the previous state.
8. Remove disposable test records through your own dashboard only if desired. This app has no delete control.

Record browser, date, expected result and observed result. Capture the form after closing the token dialog. [Verification results](VERIFICATION_RESULTS.md) records the completed checks.
