# Verification plan

## Automated

Run `npm test`. The suites verify calendar validation (including leap years), required fields, trimming, ID/length constraints, same-day deadlines, date ordering, state controls, request contracts, conditional writes, response parsing, token failure, malformed response handling, HTTP/network failure, timeout abort, demo isolation and duplicate rejection.

These are local tests, not live API benchmarks.

## Browser acceptance checklist (not yet executed)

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

## Live integration checklist (blocked on developer setup)

Use a test ID such as CHECK-20261210 and synthetic data only.

1. With an invalid development token, lookup must show an authentication error and not enable Save.
2. With a valid token, lookup absent ID. If the namespace does not yet exist, verify the actual API error is explicitly a missing namespace, not invalid-token or syntax.
3. Save; independently verify in the developer dashboard that COLLEGE-DB / PROJECT-TABLE contains the exact five fields.
4. Reload page, re-enter the token, look up ID and verify persistence.
5. Update assignee/deadline. Reload and re-query; verify persisted change.
6. In two tabs, attempt conditional creation of the same ID: verify the provider rejects duplication under primaryKey rules. Do not claim concurrency safety until verified.
7. Simulate offline mode. Failed writes retain the form and warn that outcomes can be uncertain. Reconnect, reset/re-query before retry.
8. Remove disposable test records through your own dashboard only if desired. This app has no delete control.

Record browser/version, date, expected result, observed result and screenshots (with tokens redacted) when performing these checks. No completed checklist or screenshot is fabricated in this draft.
