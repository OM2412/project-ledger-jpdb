# Verified assignment requirements

Source: Login2Xplore course Micro Project Work page, viewed 10 December 2026. The task offers three topics; this project chooses **Project Management Form**.

| Requirement | Implementation |
| --- | --- |
| Database COLLEGE-DB, relation PROJECT-TABLE | Constants in src/domain.js |
| Project ID/name/assignee/assignment date/deadline | Five labelled form fields |
| Project ID as primary key | GET_BY_KEY lookup and conditional SET writes |
| Start empty; only primary key available | Initial/reset idle state |
| Absent ID allows Save and Reset | Create state |
| Existing ID populates fields; Update and Reset available | Edit state |
| Existing ID cannot be edited | ID disabled in edit state |
| No empty data | Trimmed required-field validation |
| Successful control action returns to initial form | Save/update success and Reset |
| Code on GitHub; README includes title/description/benefits/release history | Source and README published under OM2412/project-ledger-jpdb |

The UI does not reset after a failed save/update, to preserve user work and show a useful error. The form also locks a new ID after lookup to keep the lookup result tied to the submitted record.

Selection email: received 10 December 2026; deadline 12 December 2026 before 11:59 PM, timezone not stated. Completion reply must contain the actual GitHub project URL. Do not send a completion claim until course work and quizzes are genuinely complete.
