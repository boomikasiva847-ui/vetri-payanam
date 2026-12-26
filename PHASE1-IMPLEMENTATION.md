# Vetri Payanam – Phase 1 implementation

## Included in this build
- Tamil-first dashboard and navigation
- Existing trip recording retained; payment method and paid/pending flag added
- Searchable trip history, edit and delete
- Local income and expense records
- Daily/weekly/monthly/yearly income and expense summaries with a simple income chart
- Driver and vehicle profile stored locally
- Daily income and monthly savings targets
- Savings goals
- Vehicle document register (FC, insurance, permit, licence, PUC, road tax, RC and other)
- Document photo attachment stored in IndexedDB
- Renewal date update and due/expired status
- Browser notification permission and expiry notifications when the app is opened
- Vehicle maintenance schedule records
- Basic Tamil Vetri Mentor tips
- Existing PWA/offline setup retained

## Run locally
1. Install Node.js LTS.
2. Extract this ZIP.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite.

## Important current limitations
This is the offline-first Phase 1 prototype. Driver profile information is stored on the current device. It does not yet provide real OTP login, multi-driver cloud accounts, cloud backup/synchronization, server-side access control, or remotely scheduled push notifications. Browser notifications can be displayed only when the app/browser is active and the browser grants permission. These production features require a backend, authentication provider, database hosting, and push-notification setup.

Document validity and renewal rules depend on vehicle class, age, permit and applicable regulations. The app stores user-entered dates; it does not independently verify official validity. Drivers should confirm renewal requirements through the official Parivahan portal or the relevant transport authority.
