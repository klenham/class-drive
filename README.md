# The Shelf — a class file drive

A password-gated file-sharing site for a class. Each person creates their
own account (name + their own password) using a shared class invite code,
then everyone can upload and download files together. Files are stored in
Vercel Blob; accounts are stored in Redis.

## How it works

- **Signup**: to create an account, you need the shared `CLASS_PASSWORD`
  as an invite code, plus a name and a password of your own choosing.
  Accounts are stored in Redis, keyed by a slugified version of the name
  (so names must be unique), with passwords hashed (scrypt, per-account
  salt) — see `lib/users.ts`.
- **Login**: afterwards, sign in with just your name and your own
  password. A signed, httpOnly session cookie (`AUTH_SECRET` signs it)
  keeps you logged in.
- **Storage**: uploads go straight from the browser to Vercel Blob (via
  `@vercel/blob/client`), under a path like `ama-owusu/172xxxx-notes.pdf`.
  The file list is read straight from Blob, so there's nothing else to
  host or back up.
- **Permissions**: anyone signed in can see and download every file.
  Only the person who uploaded a file can delete it.

## Local setup

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

- `CLASS_PASSWORD` — the invite code required to sign up.
- `AUTH_SECRET` — any long random string, e.g. `openssl rand -base64 32`.
- `BLOB_READ_WRITE_TOKEN` — from a Vercel Blob store (see below). Only
  needed locally; Vercel injects it automatically once deployed.
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` — from a Redis
  store (see below). Only needed locally; Vercel injects these
  automatically once deployed.

```bash
npm run dev
```

## Deploy to Vercel

1. Push this project to a GitHub repo.
2. In Vercel, **New Project** → import that repo.
3. In the project's **Storage** tab, choose **Create Database** → **Blob**,
   and connect it to the project. This sets `BLOB_READ_WRITE_TOKEN`
   automatically.
4. In the same **Storage** tab, choose **Create Database** → **Upstash
   for Redis** (or any Redis integration from the Marketplace), and
   connect it. This sets `UPSTASH_REDIS_REST_URL` and
   `UPSTASH_REDIS_REST_TOKEN` automatically.
5. In **Settings → Environment Variables**, add:
   - `CLASS_PASSWORD`
   - `AUTH_SECRET`
6. Deploy. Share the URL and the invite code with your classmates —
   everyone signs up individually from there.

## Notes

- To change the invite code later, just update `CLASS_PASSWORD` in
  Vercel's environment variables and redeploy (env var changes need a
  redeploy to take effect). Existing accounts and their passwords are
  unaffected.
- Names must be unique (they're the account key) — signup fails with
  "that name is taken" on a collision.
- There's no password reset flow (no email system) — if someone forgets
  their password, they'll need it cleared manually in Redis.
- File size limits follow Vercel Blob's client-upload limits (multi-GB is
  fine on paid plans; check your plan's limits if uploads are very large).
