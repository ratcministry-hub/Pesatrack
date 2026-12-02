# Android SMS import — PesaTrack PWA share target

PesaTrack uses Android's explicit Sharesheet integration instead of broad inbox-reading permissions.

## Setup
1. Deploy PesaTrack over HTTPS.
2. Open the deployed site in Chrome on Android and sign in.
3. Chrome menu → **Add to Home screen** (install the PWA).
4. Open the Messages app, select an M-Pesa or bank transaction alert, then Share → PesaTrack.
5. Review the parsed merchant, amount and direction in PesaTrack, then confirm to save.

## Privacy and safety
- No READ_SMS or RECEIVE_SMS permission is requested.
- Only the message(s) the user explicitly shares are submitted.
- Only normalized transaction fields are stored in an authenticated user's private review draft for 15 minutes; the original SMS body is never persisted.
- The raw SMS is deleted after confirm; drafts expire and are cleaned on subsequent imports.
- Only normalized transaction fields are retained.
- All imported records are private by default and duplicate transaction references are rejected.
- OTP, PIN and password messages are not valid transaction records.
- Do not implement background inbox scanning without a separate policy and consent review. Google Play restricts SMS permissions and may reject apps that do not qualify for an allowed core use case.

## Current limitation
This is user-initiated import, not continuous background monitoring. The Android Messages share flow must be tested on a physical Android device after the Cloudflare deployment and Supabase project are configured.
