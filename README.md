# The APP

Full-stack user registration, authentication, and administration web application built with **ASP.NET Core Web API (.NET 10)**, **Entity Framework Core**, **PostgreSQL**, and **React + TypeScript + Vite + Bootstrap 5**.

## Features

- **Database-enforced unique email index**:
  - Primary key: `pk_users` (`id`)
  - Unique index: `ix_users_email_unique` (`email`)
  - Functional case-insensitive unique index: `ux_users_email_lower` (`LOWER(email)`)
  - Duplicate registrations are caught from PostgreSQL unique constraint violations (`SqlState = 23505`), never via pre-check queries.
- **Hard deletion**: Deleted users (and their cascaded tokens/activity rows) are permanently removed from the database, allowing re-registration with the same e-mail address.
- **Per-request active-user verification**: On every protected endpoint, server middleware checks PostgreSQL to confirm the user still exists and is not `Blocked`. Blocked or deleted users immediately receive `401 Unauthorized` and are redirected to `/login`.
- **Authentication & passwords**:
  - Any non-empty password (even a single character) is accepted and securely hashed with ASP.NET Core `PasswordHasher<User>`.
  - Unverified users can sign in and use all user management features immediately.
  - Blocked users cannot sign in.
  - Asynchronous e-mail confirmation is queued in a bounded `Channel<OutgoingEmail>` and delivered by `EmailBackgroundWorker` using MailKit. Confirming changes status from `unverified` to `active` (`blocked` stays `blocked`).
  - Users can block or delete themselves as well as other users.
- **User management table & toolbar**:
  - Always-visible toolbar directly above the table: **Block** (text + icon), **Unblock** (icon), **Delete** (icon), **Delete unverified** (icon), and search filter input.
  - No buttons inside table rows.
  - Leftmost column contains unlabeled checkboxes with a select/deselect-all checkbox in the header supporting indeterminate state.
  - Default sort by last login time descending, with clickable sortable column headers (`Name`, `Email`, `Status`, `Last seen`, `Registered`).
  - Tooltips on toolbar buttons, exact timestamps on hover, and live 7-day activity sparklines backed by the `user_activities` PostgreSQL table.
  - No animations, no table wallpapers, no browser alerts.

## Environment Variables

Copy `.env.example` to `.env` in the repository root and configure:

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL URI (`postgres://user:pass@host:5432/db?sslmode=require`) or Npgsql connection string |
| `JWT_SECRET` | Yes | Random string of at least 32 characters |
| `FRONTEND_URL` | No | Public URL used in e-mail verification links |
| `CORS_ORIGINS` | No | Comma-separated allowed origins when frontend and API are deployed separately |
| `JWT_EXPIRY_HOURS` | No | Standard session lifetime (default: `12`) |
| `JWT_REMEMBER_ME_DAYS` | No | Lifetime when "Remember me" is checked (default: `30`) |
| `RUN_MIGRATIONS_ON_STARTUP` | No | Auto-run EF Core migrations on startup (default: `true`) |
| `PORT` | No | Server listening port (default: `5000` locally, `8080` in Docker) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SMTP_FROM_NAME`, `SMTP_USE_SSL` | No | SMTP settings for asynchronous verification e-mails |

## Local Development

1. Configure `.env` in the project root with your PostgreSQL `DATABASE_URL` and a 32+ char `JWT_SECRET`.
2. Start the backend API:
   ```powershell
   dotnet run --project backend/TheApp.Api
   ```
   Migrations run automatically on startup when `RUN_MIGRATIONS_ON_STARTUP=true`.
   To apply migrations manually:
   ```powershell
   cd backend/TheApp.Api
   dotnet dotnet-ef database update
   ```
3. Start the frontend dev server (in a second terminal):
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   Vite proxies `/api` requests to `http://localhost:5000` (override with `VITE_DEV_PROXY_TARGET`).

## Production Deployment (Docker / Render)

The root `Dockerfile` performs a multi-stage build that compiles the React frontend into the ASP.NET Core `wwwroot` directory and serves both the SPA and API from a single container.

- Deploy using `render.yaml` (Render Blueprint) or any Docker host (Railway, Fly.io, Azure Container Apps).
- Set `DATABASE_URL` (e.g., from Neon, Supabase, or Render PostgreSQL), `JWT_SECRET`, and optionally `SMTP_*` and `FRONTEND_URL` in your host's environment settings.
- Health check endpoint: `GET /api/health`.
