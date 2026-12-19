# Pradeep Enterprises careers website

Use Node 24. Run npm ci once on a new machine, then npm run dev and open http://localhost:3000. No credentials or database are required.

Edit lib/jobs.json to update vacancies. Applications open a role-specific WhatsApp draft. The visitor sends it manually.

Run npm run build and upload only the contents of out/ to a static host. Set SITE_URL to your HTTPS origin without a trailing slash before building to include canonical URLs and sitemap links. Rebuild after changes or deadline expiry.

Checks include npm test, npm run typecheck, npm run lint and npm run test:e2e (Edge on Windows, Playwright Chromium elsewhere).