# PesaTrack

Mobile-first personal and household finance tracker for Kenya. Currency: KES.

## Architecture
- Next.js App Router + TypeScript + Tailwind
- Supabase Auth using secure SSR cookies
- Supabase PostgreSQL with Row Level Security (RLS) for all financial records
- Cloudflare Workers deployment using Cloudflare's recommended vinext integration
- Android SMS import through the installed PesaTrack PWA share target. Users explicitly share selected messages; the app does not read the whole inbox.

## Local development
1. Node.js 22+
2. `npm install`
3. Copy `.env.example` to `.env.local` and add the Supabase project URL and anon/publishable key.
4. Apply all SQL migrations in `supabase/migrations` to the Supabase project.
5. `npm run dev`
6. `npm test`

## Cloudflare deployment
The repository workflow checks compatibility, builds the Next.js app and vinext Workers output, then deploys to the `pesatrack` Worker after tests pass. Add these repository Actions secrets:
- `CLOUDFLARE_API_TOKEN`: token with permission to deploy Workers scripts for this account.
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anon/publishable key (safe for browser use when RLS is correctly enabled).

The Cloudflare account ID is already set in `cloudflare.config.ts`. Do not add a Supabase service-role key to GitHub, the browser, Android, or this repository. The app uses the user's Supabase JWT and RLS; it does not need a service-role key.

In Supabase Authentication settings, set the Site URL to the deployed PesaTrack URL and allow that URL plus its `/auth/callback` path in redirect URLs. Enable email confirmation if required by your security policy.

## Database
Apply migrations in order:
- `0001_initial.sql`
- `0002_security_and_sms_import.sql`
- `0003_account_policy_hardening.sql`
- `0004_household_write_policy_hardening.sql`

RLS is the security boundary. API handlers verify the logged-in user and write using the user's session, never a service-role credential.

## Android SMS ingestion
Install PesaTrack as a PWA from Chrome on Android (menu → Add to Home screen). In Messages, select one or more M-Pesa/bank alerts and use Share → PesaTrack. PesaTrack parses the selected message, stores only normalized transaction fields in a private 15-minute review draft, and saves only after confirmation. The original SMS body is never stored. No READ_SMS permission is requested and the app never uploads the whole inbox.

## Safety boundaries
- Never collect M-Pesa PINs, OTPs, passwords or full inbox contents.
- Uncertain messages are not imported automatically.
- Imported transactions are private by default.
- Household visibility requires explicit sharing and membership enforced by RLS.
- The Cloudflare D1 database created during initial setup is not used by this architecture; financial records live in Supabase PostgreSQL.
