# Production checklist

## Supabase

Create a project in an approved region. Keep its database password and API secrets in a secret manager. In a fresh database, run supabase/migrations/001_portal.sql and then supabase/seed.sql in the SQL editor. Seed inserts only the five supplied roles. The migration creates private tables with RLS and no browser grants. Next route handlers use a server-only service role. Status history, notes and interview revisions are embedded in each application. Job ID links to the historical vacancy. Audit triggers record the actor and time. Check Storage for private resumes, PDF only, 3145728 bytes. Remove any existing permissive storage policies. Never grant the anonymous role reads on applicant data.

Turn off public signup in Authentication. Set Site URL to the final HTTPS origin. Allow the exact /admin/reset-password redirect for that origin. In Authentication → Users create a recruiter with a randomly generated password, confirm ownership and copy the UUID. Run `insert into recruiter_profiles(id) values ('REPLACE_WITH_AUTH_UUID');` in the SQL editor. Have the owner request password recovery at /admin/forgot-password. Configure a trusted SMTP provider and test delivery. Recovery uses Supabase's implicit email flow with the access token in the URL fragment. Configure short token lifetimes. Remove the profile row and revoke sessions to disable access.

## Hosting

Create a private GitHub repository, inspect git status and git diff --cached, then commit and push only source files. In Vercel import that repository using Next.js, project root, Node 24, npm ci and npm run build. Configure production environment variables from .env.example. Set SITE_URL to the exact HTTPS origin without a trailing slash, SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY from Supabase. Omit LOCAL_EMAIL and LOCAL_PASSWORD. Never use NEXT_PUBLIC for secrets. Use a separate Supabase project for previews.

Set SCAN_URL to an approved private HTTPS scanning endpoint and SCAN_TOKEN to its bearer secret. Contract is POST raw application/pdf with Authorization Bearer, returning HTTP 200 JSON {"clean":true} only after inspection within 15 seconds. Reject and discard other files. Production PDF submissions fail closed without a scanner. Ensure the scanner does not retain files. Validate request body limits at the host and apply edge rate limits with trusted client IP headers. Test unauthorized access, scanning, recovery, and role revocation before inviting candidates.

Add the custom domain in Vercel, create the DNS records it displays, confirm TLS and redirect aliases to the configured origin. Update Supabase URLs and redeploy after changing environment variables. Run npm start after a local production build only with the external services configured. There is no production SQLite fallback.

## Maintenance

Approve the privacy notice, retention period and access list before launch. Review access regularly. Back up Postgres and the private bucket separately with encryption and restricted access. Test restoration to an isolated project. Configure periodic deletion of expired limits rows and reconciliation of storage names with applications.data->>'resume'. Check upload age and pending transactions before removing unreferenced files. Failed inserts attempt immediate cleanup.

For verified deletion requests check identity and retention obligations, locate the record by reference using an authorised administrator, delete its private object, then remove the application including embedded history, notes and interview data. Handle related exports, audit metadata and backup expiry under the approved schedule. Archiving only hides the record. Rotate secrets if exposed. Review production logs for unintended sensitive information.

The dashboard loads the recruitment dataset in batches and filters it in the browser. For larger deployments move pagination and aggregation to database queries. Avoid concurrent edits to a single record. Bulk edits are individual writes and may partially complete on failure. Review results before retrying.
