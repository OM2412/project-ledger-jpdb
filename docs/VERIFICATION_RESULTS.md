# Observed verification results

## Version 0.4.0 · 11 December 2026

| Check | Environment | Observed result |
| --- | --- | --- |
| Test suite | Node.js 24 | 20 passed, 0 failed. |
| Create and reload | Deployed GitHub Pages and live JsonPowerDB | Saved `QA-VIDEO-MXHZFL74`, reloaded the tab, reconnected and retrieved `Synthetic QA Team` as the assignee. |
| Update and read back | Deployed GitHub Pages and live JsonPowerDB | Updated the assignee to `QA Verification Team`, then retrieved the new value by ID. |
| Duplicate creation from two tabs | Deployed GitHub Pages and live JsonPowerDB | Both tabs found `QA-DUP-MXHZFL74` available before saving. The provider accepted tab A, rejected tab B with status 400, and a fresh lookup returned `Synthetic QA Tab A`. This covers the observed duplicate-create attempt. Concurrent updates are a separate case. |
| Demo and form controls | Headless Chromium | Direct create and edit links, in-tab demo persistence, reset on an unchanged update, validation focus, and keyboard lookup/update passed. No outbound JsonPowerDB requests were made in demo mode. |
| Form layout | Headless Chromium | Checked 320, 390, 768 and 1440 CSS-pixel widths. No horizontal overflow, and the live Project ID control was above the fold at each width. |
| Interrupted writes | Headless Chromium with simulated API responses | After a lost response following a write, the recheck confirmed stored fields without resubmitting. A dropped write allowed retry after an unchanged read. A conflicting value blocked retry while keeping the draft visible. Edits made after a dropped response were preserved when the original write was confirmed. |

The two `QA-` records contain synthetic values and remain available for inspection. Interrupted-response behavior was exercised in a controlled browser test. The external network connection was available during the authenticated provider checks.

## Original integration · 10 December 2026

These observations were made in Chrome against the GitHub Pages deployment, using the user's approved development token.

## Environment

- Repository: https://github.com/OM2412/project-ledger-jpdb
- Live page: https://om2412.github.io/project-ledger-jpdb/
- Database host: `https://api.jsonpowerdb.com:5567`
- Database/relation: `COLLEGE-DB` / `PROJECT-TABLE`
- Frontend: HTML, CSS and ES modules; no external runtime packages.
- Local tests: Node.js 24, **19 tests passed**, zero failed.

## Completed browser and API checks

| Check | Observed result |
| --- | --- |
| Correct developer account | Developer dashboard showed the expected signed-in account on api.jsonpowerdb.com:5567 |
| Namespace/bootstrap | The provider's Insert UI created a clearly labelled SAMPLE-101 test record and returned status 200 |
| Real record lookup | Deployed form loaded SAMPLE-101; ID disabled, details populated, Save disabled, Update and Reset enabled |
| Real record update | Changed the sample assignee; form reported successful update and returned to empty state |
| Missing record | CHECK-20261210 lookup entered create state; Save enabled and Update disabled |
| Required values | Save with empty details produced four field errors and no successful write |
| Date ordering | Deadline before assignment date produced the expected inline error |
| Real create | Saved CHECK-20261210 from the deployed form; success message and initial empty state observed |
| Persistence | Reloaded deployed page, configured token again and retrieved CHECK-20261210 |
| Update persistence | Updated assignee to Persistence check complete, re-queried ID and observed that value |
| Invalid token | An intentionally invalid token produced HTTP 401; Save remained disabled |
| Demo boundary | Local demo loaded DEMO-101 with explicit local-only banner |
| Responsive widths | No horizontal document overflow at 390, 768 and 1440 CSS pixels; mobile screenshot reviewed |

## Issues discovered and corrected

1. The original Reset button ID shadowed HTMLFormElement.reset. Renamed it to reset-form and added regression tests against native-method shadowing.
2. Browser caches briefly mixed new HTML with old JavaScript. Added versioned asset URLs.
3. The initial application/json transport failed to reach the API from the deployed page. Switched to a simple text/plain JSON-body request. Real retrieval and conditional writes then succeeded. No browser security setting was disabled.

## Pending after the original integration

- Two-tab conditional duplicate-create test: interrupted before completion. No concurrency guarantee is claimed.
- Live offline/timeout write-outcome recovery test. Local mocked timeout handling passes.
- Full accessibility, keyboard-only, screen-reader and cross-browser audits.
- Account restart/disk durability across provider maintenance. Reload persistence only was tested.
- Course learning completion, the course quizzes and HR completion email.
- A separately tagged GitHub release.

The two clearly labelled synthetic records SAMPLE-101 and CHECK-20261210 were retained for inspection. They contain test data, not real student/project records. No successful completion is claimed for an interrupted operation.
