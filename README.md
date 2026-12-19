# Pradeep Enterprises recruitment

Open G:\Trinity\site in VS Code. Install Node.js 24 LTS with npm from https://nodejs.org/ and Git from https://git-scm.com/. Restart the terminal, check `node -v` and `npm -v`, and accept the recommended VS Code extensions.

1. Run `npm ci` with the committed lockfile, or `npm install` when updating dependencies.
2. For a new checkout, copy .env.example to .env.local. Set LOCAL_EMAIL and LOCAL_PASSWORD to private development values. Generate a password with `node -p "crypto.randomUUID()"`. This workspace already has a generated local login in .env.local. Leave Supabase credentials empty for SQLite.
3. Run `npm run dev` and open http://localhost:3000. Use the footer recruiter link or /admin/login. Use localhost consistently because forms check the origin. On Windows use npm.cmd if execution policy blocks npm.ps1.
4. Use Run Task in VS Code for development, quality checks and build. F5 launches the development command. Stop an existing dev process before launching another.

SQLite is only enabled in development without SUPABASE_URL. Node may display an experimental SQLite notice. The .local directory holds unencrypted development data, screenshots and PDFs. Use fictional local test details only. Keep .local, .env.local and test output out of version control. Email recovery requires Supabase. Change the local password in .env.local and restart for local access.

## Operations

Open Job Vacancies to create or edit a role. Use a unique lowercase hyphenated slug and one responsibility per line. Preview, choose Draft, Published, Closed or Archived, and save. Reopen with Published and check the deadline. Closing retains historical applications. Recruitment Settings pauses all listings.

Search Applications by name, reference or mobile. Select rows on one page for confirmed status changes. CSV contains the filtered table fields. Store exports only on authorised devices. Open a candidate to review details, add private notes, change status or archive. An interview saved from the profile supersedes the previous one. Times use IST. Re-enter the correct visibility when cancelling or rescheduling. Only approved details appear in tracking. The invitation link opens WhatsApp for manual review and sending.

See [deployment](DEPLOYMENT.md) and [testing](TESTING.md).
