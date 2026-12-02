# PesaTrack

Mobile-first personal and household finance tracker for Kenya. Default currency: KES.

## Stack
- Next.js App Router + TypeScript + Tailwind CSS
- Supabase Auth + PostgreSQL with Row Level Security
- Cloudflare deployment target
- M-Pesa/bank SMS paste import in web; Android companion required for automatic SMS capture

## Setup
1. Node.js 20+
2. `npm install`
3. Copy `.env.example` to `.env.local` and configure Supabase.
4. Apply `supabase/migrations/0001_initial.sql`.
5. `npm run dev`

## Integration boundaries
A browser cannot silently read SMS inbox messages. Automatic capture requires a separately installed Android app with explicit permissions and consent. Safaricom Daraja does not provide unrestricted personal M-Pesa statement access. Never collect M-Pesa PINs or OTPs.

See `docs/PRODUCT_ROADMAP.md` and `docs/ANDROID_SMS_COMPANION.md`.