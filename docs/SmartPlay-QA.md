# SmartPlay | Version 9 extension

## Release scope

The login card retains the two themes and adds three role tabs. Firebase identifies the account. The server retains its original role on profile edits. New student registrations record a guardian declaration. This is self-attestation only. Linking remains a post-registration step under Exams and the adult dashboard. Codes expire after 15 minutes.

Teachers need a verified email, completed institution details, a verification request and manual approval by the existing site owner. The owner must independently confirm credentials. Review requests are under Admin for a student-role owner or on the adult dashboard for an adult owner. Existing records remain in the same storage. No database migration or production test accounts.

## Checks performed

- Production build passed. Browser preview showed the original login layout and the separate fields for each role. No credentials were submitted.
- After building, run node verify.mjs for local integration tests. Firebase and object storage are simulated in memory. Pending teacher and request checks passed. Approval was seeded for the scheduling tests. These tests checked student links, groups, question preview equality for Mathematics, Science and English, selected student visibility, scoring, submitted counts, duplicate write protection, parent visibility, unlinking, study records and practice record isolation.
- 96 topic entries and 733 question records passed structural checks for unique prompts within each set, distinct options and inclusion of the answer key. This does not establish educational accuracy. 13 topics have 50 generated variants each, and 83 have one check each. Difficulty bands are provisional. The gap to 50 for these topics alone is 4,067. Additional official chapters are outside this count.

## Coverage and open work

Official references consulted include the NCERT publication list and Maharashtra eBalbharati textbook catalogue. The two board selectors link to the respective textbook resources. Content is shared supplementary practice for Classes 1–6. Full syllabus mapping, independent review, detailed notes and illustrations for each chapter, all exercise formats and full video coverage remain incomplete. Browser Print / Save PDF provides topic notes. Midterm, final, mock and unit practice use the currently filtered questions and are not official papers.

The report preference sets the default on-demand time window. No scheduled notifications. Downloaded reports use plain text. New standard practice attempts sync to the account and load on sign-in. Legacy local history stays local. Study bookmarks and completion sync separately. Practice data is self-reported. Formal exam scoring is server-side. Timers auto-submit from an open browser and the server enforces the deadline. Closing the tab does not submit answers. Existing result storage is retained without automatic deletion. A retention schedule and verified guardian process still need owner decisions before use with real children.

## Remaining verification

Real Google, Apple, email verification/delivery, password resets, persistent sessions, live owner approvals, mobile devices, offline recovery, cross-device operation, classroom load, timer expiry and exhaustive prior-feature regression testing remain unverified. Use non-sensitive test accounts for end-to-end checks before enrolment.
