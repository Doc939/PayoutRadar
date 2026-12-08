# Neon migration (prepared 2026-11-17)

This local branch replaces the Supabase client with server-only PostgreSQL queries,
Managed Better Auth and S3-compatible Neon Object Storage. No production cutover has
been performed. The old Supabase database is paused; its data, identities and logos
are preserved in the original backup; application rows have now been imported and compared on data-import-20261117. Firms are active data, the old profile is in restricted legacy_import; Auth credentials/sessions are not migrated. `data/firms.json` is an old repository snapshot, not a
verified copy of the hosted database or current firm rules.

## Runtime configuration

Provide through the hosting provider's secret/environment settings; never commit
values or put them in client bundles:

- `DATABASE_URL`: pooled Neon PostgreSQL connection (application server only).
- `NEON_AUTH_BASE_URL`: managed Auth URL for this branch.
- `NEON_AUTH_COOKIE_SECRET`: random value of at least 32 characters.
- `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`,
  `AWS_SECRET_ACCESS_KEY`: branch-scoped object storage configuration.

Use a project in `aws-eu-central-1` (Frankfurt). Enable Managed Auth and create
`firm-logos` with `public_read` access; writes remain authenticated server-side.
Register `https://payout-radar.vercel.app` and intended preview origins as trusted
Auth domains. Localhost must be allowed for development. Auth uses same-origin
`/api/auth/*` handlers and the Neon Next SDK, not cross-site browser cookies.

## Database and identity migration

1. Run `migrations/001_neon_schema.sql` on an isolated migration-test branch.
2. Export old firms/profiles and storage inventory using an authorized source
   connection. Match schema, compare counts/values, and copy all logo objects.
   Preserve original exports; never call an empty schema a successful migration.
3. Supabase password hashes/sessions are not transferred by this code. Provision
   Neon identities, arrange new sign-in/reset flow, and explicitly match approved
   admins to their new user IDs in `public.profiles`. **Never** auto-promote the
   first signup or grant privileges by user-controlled metadata/email alone.
4. No profile or default admin is inserted by this migration. Every admin mutation
   validates the managed session and its database `profiles.role` before querying
   or uploading; the server-only owner connection bypasses RLS deliberately.
5. Configure a CDN in front of public logo objects for production. Upload keys are
   versioned; only PNG/JPEG/WebP/GIF up to 1 MiB are accepted, with signatures checked.
6. After branch tests and data comparison, request production cutover approval.

## Checks

`node --test test/*.test.mjs` checks denied direct access, role spoofing and input
validation. `npm run build` checks framework integration. Full Auth sign-in,
sign-out, cookie restoration/revocation and logo upload need real branch secrets,
an approved admin identity and browser verification. Verify unauthenticated and
ordinary users cannot invoke any admin action directly.

Public database errors fail the page instead of silently publishing an empty list.
The local dependency update to Next 16 is needed for the current Neon SDK's Next
peer support; inspect its build/runtime on the preview before publishing.

The old `lib/supabase/*` files remain as unused reference; no active app import
uses them. Existing hosted services are untouched.

## Data import result 2026-11-17
Project ancient-base-95317559, branch br-frosty-tooth-b9r9oigf: 10 firms, 1 legacy profile, 0 proofs verified against the actual Supabase backup. Apply migrations/002_legacy_archive.sql along with 001 when preparing another empty target. Original Storage archive has zero objects. Empty firm-logos and proofs buckets are currently private: automatic approval rejected public_read creation. Public-URL logo uploads require explicit approval for public access or an agreed private-serving design before using that feature. Do not bypass that rejection. Existing admin identity still needs an explicit new Neon identity mapping; do not promote by email/client claims.
