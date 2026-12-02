# Android SMS companion — implementation contract

The Android app is separate from the mobile website. It must not be simulated with browser permissions.

- Explain exactly what messages are processed before requesting permissions.
- Request only minimum Android permissions and verify Google Play SMS policy eligibility.
- Parse locally; extract amount, merchant, direction, timestamp and transaction reference.
- Never upload full inbox contents or unrelated messages.
- Let users pause, disconnect, delete imported data and revoke permissions.
- Never collect PINs, OTPs or passwords.
- Upload normalized transaction fields with a stable dedupe hash, not raw SMS by default.
- Require review for uncertain parsing; test reversals, fees, paybill, till, send/receive, airtime and withdrawals.
