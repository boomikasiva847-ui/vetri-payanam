# Vetri Payanam – Individual driver accounts and private records

## What changed
- Every driver registers with their own name, mobile number and password.
- A mobile number can register only once on this browser/device.
- Each personal record is saved with the signed-in driver's account ID (mobile number): trips, expenses, documents, maintenance, savings goals, customers, family contacts and driver profile.
- Lists and reports return only records owned by the currently signed-in account.
- Update/delete operations are restricted to the current account's records.
- Logging out clears the active session. The next driver must log in with their own account or register.
- Community posts remain a shared community feed by design; private trips, income, expenses, documents and profile details are not shown there.

## Important limitations
This is still an offline/local prototype. Accounts and records live in the browser/device. They do not sync between phones or browsers. This is not server-enforced security: someone with access to the device/browser storage or developer tools may inspect local data. For a public release, add a backend (for example Node.js/Express + PostgreSQL), server-side authentication, authorization checks on every API, secure password hashing, OTP/phone verification, HTTPS, backups and account recovery.

## Existing data
Records saved before this per-account change do not have an owner ID. They are intentionally hidden from signed-in accounts rather than risk showing one driver's old data to another. Back up any important old records before replacing the project.

## Run
```bash
npm install
npm run dev
```
