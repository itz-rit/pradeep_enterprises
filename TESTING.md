# Verification

Use Node 24 and a clean development workspace with .env.local configured for SQLite. Run npm ci. On Windows the tests use installed Microsoft Edge. Elsewhere run npx playwright install chromium.

- npm run typecheck checks strict TypeScript.
- npm run lint checks ESLint.
- npm test checks seed data, salary distinctions and publication logic.
- npm run test:e2e starts or reuses localhost:3000. It exercises navigation and forms in headless Playwright. Screenshots go to .local. The workflow creates temporary local test data and removes its own candidate, PDF and vacancy in teardown. It skips when Supabase is configured. Never target production.
- npm audit checks dependency advisories.
- npm run build creates an optimised production build.

If a previous run was interrupted, inspect .local for leftover fixtures. If port 3000 is occupied, stop the conflicting server. For origin errors check SITE_URL, protocol, port and hostname. If the backend is unavailable verify migrations, keys, storage and scanner configuration. For missing jobs check publishing, deadlines and Recruitment Settings.

Before release use an isolated Supabase staging instance. Verify anonymous and non-recruiter requests cannot read tables, list objects or download a résumé. Check password reset, revoked access, duplicate submission, candidate-visible history, private notes, invalid PDF rejection, upload cleanup, export handling, deadlines and competing edits. Scan the QR with a mobile device and check the destination without sending. Audit keyboard and screen-reader navigation. Measure Lighthouse on the production build.
