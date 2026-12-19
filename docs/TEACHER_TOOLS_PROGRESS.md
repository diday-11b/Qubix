# Teacher Tools phase 1

| ID | Objective | Stage | Dependencies | Acceptance criteria | Status |
| --- | --- | --- | --- | --- | --- |
| TT-01 | Teacher Tools hub | Local QA complete | Qubix shell and typography | Navigation opens the two-card hub in Star Chart, Attendance order. Both tools have a return link. | Verified in the built site |
| TT-02 | Persistent Star Chart | Local QA complete | Teacher profile, class roster, rewards, Teacher Tools migration | Class goal, individual and bulk awards, nonnegative totals, idempotent retries, sticker unlocks, and reload. | Verified against isolated Postgres |
| TT-03 | Daily attendance | Local QA complete | Teacher profile, class roster, Teacher Tools migration | All three modes share class/day records. Teachers can finalize or correct roll call. Repeated taps and retries leave one record per learner. | Verified against isolated Postgres |

## Implementation

The browser uses the Qubix class list and the current roster from the existing class membership tables. Server functions check the teacher role and class ownership. The same private data tables and request ledger serve all attendance modes. The earlier classroom utility links to the saved Star Chart, replacing its temporary tally. The existing achievement and student reward history pick up new class-star stickers.

Classroom attendance defaults to the device’s local date. Teachers can select another date, and switching modes preserves the class and date. Finalizing records absence for learners awaiting check-in. Mood and face choices are kept in browser session storage. Class star milestones ship at 5, 10, and 25 stars and unlock once per learner across classes. Bulk changes award or remove one star per eligible learner and display the class and learner count before saving.

## Modified files

- Feature UI and behavior in `frontend/teacher-tools/index.html`, `frontend/assets/qubix-teacher-tools.css`, and `frontend/assets/qubix-teacher-tools.js`.
- Shared shell and navigation in `frontend/assets/qubix-design-system.css`, `frontend/assets/qubix-design-system.js`, `frontend/src/components/site-shell.js`, `frontend/01._qubix_public_homepage/code.html`, and `frontend/04._qubix_teacher_dashboard/code.html`.
- Legacy utility connection in `frontend/20._qubix_teacher_classroom_utility_suite/code.html`, `frontend/assets/qubix-classroom-tools.js`, and `frontend/assets/qubix-classroom-tools.css`.
- Authentication, data client, and build entry in `frontend/assets/qubix-auth-flow.js`, `frontend/assets/qubix-supabase.js`, and `frontend/scripts/verify-build.mjs`.
- Database changes in `backend/supabase/migrations/20261207080301_teacher_tools.sql`.

## Testing results

- `npm run check` passed 114 tests and the typography check. `npm run build` and `npm run verify:build` verified 290 public files and 194 route rules.
- `python frontend/tests/verify_navigation.py --http --base-url http://127.0.0.1:8002` passed for 50 pages and 27 destinations. `git diff --check` passed.
- Edge DevTools checks at 390, 768, and 1280 px verified the hub, Star Chart, mode chooser, and roll call. Checked responsive overflow, spacing, Qubix colors, sizes, English and Khmer font loading, keyboard focus, touch targets, console, and network. The tablet header overflow was fixed and retested.
- Browser checks exercised sign-in routing, class selection, individual and bulk star changes, goal edits, sticker unlocks, all attendance modes, failed saves and retries, repeated taps, corrections, and refresh. Playwright simulated the Supabase HTTP layer and ran the RPCs against isolated Postgres. Two intentional failed save responses confirmed recovery.
- Isolated Postgres accepted all 28 repository migrations. Checks verified authenticated class ownership, rejection of other teachers and learner accounts, denial of anonymous access and direct table reads, nonnegative totals, sticker uniqueness, date isolation, and attendance corrections.

## Remaining verification

Compare against the four screen samples when available. The implementation used the written Academoo document and the interaction brief. The migration is ready for a staging run against a connected Supabase project. Hosted sign-in and live classroom data still need that staging verification.
