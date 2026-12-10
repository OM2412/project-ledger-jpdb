# Project Ledger

A focused Project Management Form for the Login2Xplore **Introduction to JsonPowerDB – V2.0** micro-project. It stores the five required fields in `COLLEGE-DB` / `PROJECT-TABLE` and uses `Project-ID` as the primary key.

Prepared for **Om Singh Jadon** as an AI-assisted learning project. Review the implementation, run it against your own development account, and understand it before submitting. Course videos and selection quizzes are not completed by this repository.

## Current status

**Educational prototype: 19/19 automated domain/API tests passed on 10 December 2026 (Node.js 24). Live create, read, update and persistence were verified on the deployed form against api.jsonpowerdb.com:5567.** The labelled local demo uses temporary, in-memory sample records and is separate from the verified live path. No performance, hiring, course-completion or production-readiness claims are made.

## Try Project Ledger

[**Create a sample project**](https://om2412.github.io/project-ledger-jpdb/app.html?mode=demo&sample=new) · [Edit a sample project](https://om2412.github.io/project-ledger-jpdb/app.html?mode=demo) · [Live workspace](https://om2412.github.io/project-ledger-jpdb/app.html) · [Verification results](docs/VERIFICATION_RESULTS.md)

![Project Ledger sample record in edit mode](assets/workspace-demo.webp)

The create demo opens a ready-to-save draft. Save it, then look up the same ID to see the record in the current tab. The edit demo opens `DEMO-101`. Change its assignee, select **Update project**, then select **Load sample project** to see your change. The live workspace uses a development token entered by the user.

```mermaid
flowchart LR
    form["Browser form"] --> state["Form state and validation"]
    state --> adapter{"Storage mode"}
    adapter --> jpdb["JsonPowerDB API"]
    adapter --> demo["Sample data in tab memory"]
```

## Run locally

No framework, package install or build step is needed. Use Python 3 and a modern browser:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0.1:8080` for the overview or `/app.html` for the workspace. Serve over HTTP rather than double-clicking `index.html`, because the app uses ES modules. Alternatively run `npm start`. To run the unit tests, use Node.js 20+ and `npm test`.

## Live setup

1. Complete developer registration at https://api.jsonpowerdb.com:5567/user/index.html. This is separate from the Labs course login.
2. Complete the registration CAPTCHA and any required password change yourself.
3. Follow the course's token instructions in your developer dashboard.
4. Open **Connection settings**, enter your own development token and choose **Use token**. This only configures the token; the first ID lookup verifies API access.
5. Work only with disposable test data. The token lives in a JavaScript variable for this page lifetime, not in source code, cookies, localStorage, sessionStorage, a URL or the demo data.
6. Do not commit a token or include it in screenshots, videos, README examples or support logs.

The fixed HTTPS host matches the account verified in the user's developer dashboard on 10 December 2026: `https://api.jsonpowerdb.com:5567`. The course mentions a different host (`api.login2explore.com:5577`); credentials and tokens must match their own server. This app cannot resolve account access, CORS, certificate or token-permission problems on behalf of the provider. Do not bypass browser certificate warnings.

## Scope of functionality

| State | Enabled fields | Enabled form controls |
| --- | --- | --- |
| Initial/reset | Project ID only | Look up after entering an ID |
| Looking up / writing | None | None |
| New ID | Project details; ID locked | Save, Reset |
| Existing ID | Project details; ID locked | Update, Reset |
| Write outcome unknown | Project details; ID locked | Check stored record, Reset |

Enter an ID and select **Look up** or press **Enter**. A successful save or update clears all fields and focuses Project ID. An unchanged update returns to the empty form without a database write. A failed write keeps the draft. When a response is lost, **Check stored record** fetches the same ID. If the stored values match the prior write, the app confirms them. If the record is still in its prior state, the app offers a retry. If the stored record has changed independently, the app keeps the draft and blocks further writes until reset.

Required fields: `Project-ID`, `Project-Name`, `Assigned-To`, `Assignment-Date`, `Deadline`. Validation includes trimmed non-empty values, length limits, real calendar dates and deadline ordering. IDs remain case-sensitive. The calendar-day hint is calculated from the current form, not invented analytics.

## Engineering decisions

- **Explicit UI modes:** `idle`, `create`, `edit`, with a busy flag. No guessing a record's existence after a network or generic API error.
- **Asynchronous requests:** `fetch` with an AbortController timeout keeps the interface responsive. No synchronous AJAX or third-party script dependency.
- **Conditional writes:** `GET_BY_KEY` looks up the indexed ID. `SET` with `type: PUT` creates, while `type: UPDATE` updates at `/api/iml/set`, both with `primaryKey: Project-ID`. These are the documented conditional modes, avoiding the default blind-upsert behavior and relying on the server's primary-key rules. Live create, read and update were verified on the deployed form. Concurrent writes were outside those completed checks.
- **Write recovery:** when the server outcome is unknown, the app reads the stored record before allowing another write. It compares the response with the submitted values and the original record and retains newer draft edits.
- **Small modules:** `domain.js` handles validation/state rules; `api.js` owns database requests and a separate demo adapter; `app.js` connects them to the UI.
- **Accessible basics:** native labels, keyboard operation, focus management, disabled states, a skip link, live status messages and field-level errors. No formal accessibility audit has been performed.
- **Visible demo boundary:** demo mode is explicitly labelled, does not call the API and does not silently replace a failed live connection.
- **Safe rendering:** messages and data are assigned through `textContent`/input values, not HTML interpolation. Raw server errors and tokens are not displayed or logged.

## Benefits of using JsonPowerDB

For this assignment, its JSON/REST interface lets the form work directly with the database without an application server. The same request model covers indexed retrieval and conditional writes. This makes it practical to learn form-to-database flows with a small codebase; it does not remove the need for authentication, validation or access controls in a deployed product.

## Limitations and honest evaluation

- Live create/read/update/reload, required-field validation, date ordering and rejected-token handling were verified on 10 December 2026. Automated tests still use mocks; see [verification results](docs/VERIFICATION_RESULTS.md) for the distinction.
- Responsive widths of 390, 768 and 1440 CSS pixels were checked with no horizontal overflow. A full keyboard/screen-reader audit and an offline-write check remain pending.
- A client-side token is visible to the page's user and browser tools. This is an educational development client, not a public multi-user app. A production version would require appropriate server-side credential isolation and per-user authorization.
- There is no change-version/optimistic-concurrency feature; another editor could overwrite a record between lookup and update. A larger system would need a provider-supported version check.
- This micro-project intentionally does not add delete, dashboards with fabricated statistics, AI features or unrelated dependencies.
- The course has four sections. The final Quiz and Certificate section unlocks after the three prerequisite section tests are marked complete. Course and quiz completion must be verified separately from this repository.

See [test plan](docs/TEST_PLAN.md), [walkthrough](docs/WALKTHROUGH.md) and [requirements](docs/REQUIREMENTS.md).

## Release history

### 0.4.0 — 11 December 2026

Added direct create and edit demos, a more compact workspace, and a reset on untouched updates. Added a read-back step for uncertain writes that preserves draft edits and prevents blind retries.

### 0.3.1 — 11 December 2026

Added Enter-key submission from text detail fields, state-specific loading labels, a prominent Update action, assignment-date guidance in the deadline picker, and larger mobile controls. Date constraints clear on reset. Existing API and validation tests pass.

### Branding update — 10 December 2026

Added the Project Ledger logo to the landing page, workspace and browser tab. The landing page uses a short logo animation that respects reduced-motion settings, and includes a creator profile with a LinkedIn link. Verified the updated landing page and demo on desktop and mobile.

### 0.2.0 — 10 December 2026

Added a project overview with a real screenshot, a direct link that opens the sample record, and a dedicated live workspace. Added an explicit lookup action and a sample-loading button.

### 0.1.1 — 10 December 2026

Fixed native form-reset method shadowing, versioned browser assets and changed transport to a simple JSON-body request. Live CRUD/persistence and responsive checks completed; 19 local tests pass. The two-tab duplicate-create check remains pending.

### 0.1.0 — 10 December 2026

Initial HTML/CSS/JavaScript implementation, explicit form workflow, conditional JPDB adapter, isolated local demo, validation and automated tests. Source published in OM2412/project-ledger-jpdb; initial live verification was pending at this version. No tagged release is claimed.

## Sources

- [Assigned course](https://labs.login2explore.com/course/view.php?id=14)
- [Micro Project Work](https://labs.login2explore.com/mod/page/view.php?id=139)
- [GitHub/README requirements](https://labs.login2explore.com/mod/page/view.php?id=140)
- [Official JsonPowerDB command reference](https://login2explore.com/jpdb/docs.html)

The implementation is original to this assisted exercise; source links describe the assignment and API, not copied candidate solutions.
