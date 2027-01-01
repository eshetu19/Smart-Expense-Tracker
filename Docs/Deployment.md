# Production Deployment

## Hosting layout

Import the repository with its root directory set to the repository root (`./`). Do not set the Vercel project root to `client/` or `server/`; the root `vercel.json` defines both service roots and their routing.

- Vercel Hobby hosts the Vite frontend and Express API using the root `vercel.json` Services configuration.
- MongoDB Atlas stores application records.
- Vercel Blob stores profile pictures in a public store and transaction attachments/report exports in a private store.
- GitHub Actions runs recurring transactions and report generation every five minutes, plus budget renewal and report cleanup daily.
- SMTP is required for email verification and password-reset messages.

## Runtime

Use Node.js 22 or newer. The backend package declares Node.js 22 as its minimum runtime.

## Vercel project environment variables

Set these for the Production environment. Set Preview too only if preview deployments should use production-like services.

### Application and database

For MongoDB Atlas, use a dedicated database user with access only to the application database. Vercel Hobby deployments do not have a fixed outbound IP allowlist; if the Atlas cluster currently allows only your development machine's IP, add the Atlas access-list entry required for Vercel connectivity (commonly `0.0.0.0/0`) and protect it with a strong unique database password. Never commit the connection string.

- `NODE_ENV=production`
- `CLIENT_URL=https://YOUR-VERCEL-DOMAIN`
- `API_PREFIX=/api/v1`
- `MONGO_URI=YOUR_ATLAS_CONNECTION_STRING`
- `DB_POOL_SIZE=5`
- `DB_TIMEOUT_MS=5000`
- `JWT_ACCESS_SECRET=UNIQUE_RANDOM_SECRET_AT_LEAST_32_CHARACTERS`
- `JWT_REFRESH_SECRET=DIFFERENT_UNIQUE_RANDOM_SECRET_AT_LEAST_32_CHARACTERS`
- `JWT_ACCESS_EXPIRES_IN=15m`
- `JWT_REFRESH_EXPIRES_IN_DAYS=7`
- `CORS_ORIGIN=https://YOUR-VERCEL-DOMAIN`
- `LOG_LEVEL=info`

### Blob storage

Create two Vercel Blob stores and connect both to the Vercel project with read/write token environment variables:

1. Public store for profile pictures. Use the custom environment variable prefix `BLOB_PUBLIC`.
2. Private store for transaction attachments and report exports. Use the custom environment variable prefix `BLOB_PRIVATE`.

The expected environment variables are:

- `FILE_STORAGE_PROVIDER=blob`
- `BLOB_PUBLIC_STORE_ID`
- `BLOB_PUBLIC_READ_WRITE_TOKEN`
- `BLOB_PRIVATE_STORE_ID`
- `BLOB_PRIVATE_READ_WRITE_TOKEN`
- `MAX_FILE_SIZE_MB=5`

Keep both read/write tokens server-side. Never add them to Vite variables or frontend code.

### Email delivery

Email verification and password reset require a working SMTP account. The production backend intentionally refuses to start if SMTP credentials or a sender address are missing.

Brevo Free is one option: it includes 300 emails per day without a time limit. Brevo SMTP uses `smtp-relay.brevo.com`, port `587`, the SMTP login, and an SMTP key (not an API key). Brevo requires an authenticated sending domain and configured sender.

If no custom domain is available, a personal Gmail SMTP account can be used for a small portfolio deployment: `smtp.gmail.com`, port `587`, Gmail address as both SMTP login and sender, and a Google App Password. App Passwords require 2-Step Verification and may not be available on every account. Personal Gmail has a 500-message-per-day sending limit.

Set:

- `SMTP_HOST`
- `SMTP_PORT=587`
- `SMTP_USER`
- `SMTP_PASS`
- `MAIL_FROM` (must be an approved sender address)

### Background job authentication

Generate one strong random value locally, for example with `openssl rand -hex 32`.

- Set `CRON_SECRET` in Vercel Production.
- Add the exact same value as the GitHub repository Actions secret named `CRON_SECRET`.
- Add a GitHub Actions secret named `PRODUCTION_API_URL` with the API base URL, including the prefix, for example `https://YOUR-VERCEL-DOMAIN/api/v1`.

The scheduler endpoint is `POST /internal/jobs/run`. It accepts only the authenticated modes `frequent` and `daily`.

## Frontend build environment variables

Set these for the Vercel frontend service:

- `VITE_FILE_STORAGE_PROVIDER=blob`
- `VITE_API_BASE_URL=/api/v1` (optional; this is the production default)

Do not expose database credentials, JWT signing secrets, SMTP credentials, Blob read/write tokens, or the cron secret through any `VITE_` variable.

## Free-tier constraints

- Keep Vercel on Hobby. Monitor Blob usage; the free allowance is limited and exceeding it can suspend Blob access for 30 days.
- The repository is public, so standard GitHub-hosted Actions runners are free. GitHub scheduled workflows run only from the repository's default branch and may be disabled after 60 days without repository activity.
- Do not enable paid add-ons, paid upgrades, usage-based add-ons, or automatic spending.

## Final smoke tests

After deployment, test registration, verification email, login, refresh, logout, password reset, transaction CRUD, profile upload, private attachment upload/download/delete, PDF/CSV report generation/download, recurring transaction processing, budget renewal, and mobile/tablet/desktop rendering.
