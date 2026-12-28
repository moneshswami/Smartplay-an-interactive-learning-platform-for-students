# SmartPlay 2.0

[Open SmartPlay](https://smartplay.azurejuice128.chatgpt.site/) · [Portfolio](https://moneshswami.github.io/Portfolio-/#projects) · [Data model](docs/model.dot)

SmartPlay helps students in Classes 1–6 practise questions and review their progress. The catalogue covers CBSE and Maharashtra State Board. Students can study by topic, teachers can assign exams, and linked parents can review results. The hosted app requires sign-in for personal learning features.

## Adaptive study and Java storage

Study Material includes a class-filtered coach, topic search and quizzes for 1,099 catalogued textbook resources. Bayesian knowledge tracing uses quiz responses to prioritise revision. Search uses term weighting in the class catalogue. Maths variants are generated from templates. Language tasks practise reading skills and reuse short original passages. The catalogue is not certified as a complete syllabus.

The [Spring Boot and MySQL service](backend/README.md) implements optional persistence behind the existing Worker. See [integration checks](backend/check.mjs) for a local end-to-end test. The hosted account data stays on R2 until a separate service and data migration are configured.

## Source guide

This is a standalone snapshot updated with two-player Study Rooms and 28 Class 6 maths guides. Deployment settings have been moved to configuration. No production accounts, student records or installed dependencies are included.

| Area | Files |
| --- | --- |
| React interface and sign-in | [src.jsx](src.jsx), [login.jsx](login.jsx) |
| Study and quizzes | [catalogue.js](catalogue.js), [questions.js](questions.js), [study.jsx](study.jsx) |
| Classrooms and exams | [classroom.jsx](classroom.jsx), [school.js](school.js) |
| API and persistence | [worker.js](worker.js), [bundle.mjs](bundle.mjs) |
| Automated checks | [verify.mjs](verify.mjs) |

Study Rooms use two student accounts in the same class and board. Enter a private 10-character code within 30 minutes. The server scores five synchronized rounds and stores the results in practice history.

## Local setup

Use Node.js 24 and npm. Create a Firebase web app, enable the sign-in providers you intend to use and authorize your local domain. Copy .env.example to .env.local and fill in the web app configuration and support address. VITE_ values are visible to the browser. Never put private credentials there.

1. Run `npm ci` to install the locked dependencies.
2. Run `npm run dev` to preview the Vite frontend. The dev server alone does not provide the authenticated API.
3. Run `npm run build` to produce the frontend and the bundled worker at dist/server/index.js.
4. Run `npm test` after building to check scoring, permissions, course structure and progress with simulated identity and storage.

For a full deployment, serve the bundled worker at the site root with an R2 bucket binding named BUCKET and a worker variable FIREBASE_API_KEY for the same Firebase project. For owner features set OWNER_EMAIL_SHA256 to the lowercase hexadecimal SHA-256 digest of the lowercase verified owner email. For Sites packaging, copy .openai/hosting.example.json to .openai/hosting.json and supply your own project ID before building. Keep production configuration out of Git.

The public demo is hosted separately. Pushing to this repository does not update it.
