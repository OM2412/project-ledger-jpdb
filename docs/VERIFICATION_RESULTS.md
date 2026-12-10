# Observed verification results

Date: **10 December 2026**. These observations were made in the user's connected Chrome browser against the GitHub Pages deployment, using the user's approved development token. The token is not included here or in the source.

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

## Still pending / not claimed

- Two-tab conditional duplicate-create test: interrupted before completion. No concurrency guarantee is claimed.
- Live offline/timeout write-outcome recovery test. Local mocked timeout handling passes.
- Full accessibility, keyboard-only, screen-reader and cross-browser audits.
- Account restart/disk durability across provider maintenance. Reload persistence only was tested.
- Course learning completion, the course quizzes and HR completion email.
- A separately tagged GitHub release.

The two clearly labelled synthetic records SAMPLE-101 and CHECK-20261210 were retained for inspection. They contain test data, not real student/project records. No successful completion is claimed for an interrupted operation.
