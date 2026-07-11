# The Shelf — a class file drive

A tiny password-gated file-sharing site for a class. Everyone signs in with
their name and one shared password, then can upload and download files
together. Files are stored in Vercel Blob — there's no separate database.

## How it works

- **Login**: one shared `CLASS_PASSWORD` for the whole class. Each person
  also types their name, which is attached to whatever they upload and
  stored in a signed, httpOnly session cookie (`AUTH_SECRET` signs it).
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

- `CLASS_PASSWORD` — whatever password you want the class to use.
- `AUTH_SECRET` — any long random string, e.g. `openssl rand -base64 32`.
- `BLOB_READ_WRITE_TOKEN` — from a Vercel Blob store (see below). Only
  needed locally; Vercel injects it automatically once deployed.

```bash
npm run dev
```

## Deploy to Vercel

1. Push this project to a GitHub repo.
2. In Vercel, **New Project** → import that repo.
3. In the project's **Storage** tab, choose **Create Database** → **Blob**,
   and connect it to the project. This sets `BLOB_READ_WRITE_TOKEN`
   automatically.
4. In **Settings → Environment Variables**, add:
   - `CLASS_PASSWORD`
   - `AUTH_SECRET`
5. Deploy. Share the URL and the password with your classmates.

## Notes

- To change the class password later, just update `CLASS_PASSWORD` in
  Vercel's environment variables and redeploy (or use "Redeploy" — env var
  changes need a redeploy to take effect).
- There's no per-person account creation or email verification — anyone
  with the password can sign in as any name. That's fine for a class of
  people who trust each other, but don't reuse this password anywhere
  sensitive.
- File size limits follow Vercel Blob's client-upload limits (multi-GB is
  fine on paid plans; check your plan's limits if uploads are very large).
