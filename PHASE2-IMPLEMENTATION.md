# Vetri Payanam – Phase 2 implementation

## Added modules

1. **Customer Management (`/customers`)** – create and remove customer records with name, optional phone number and notes. New Trip can optionally associate a customer with a trip.
2. **Payment Management (`/payments`)** – lists unpaid trips, totals outstanding fares, and lets the driver mark a trip as paid. It is a local ledger only; it does not collect UPI/card payments.
3. **Family Management (`/family`)** – stores family contacts locally and shares a monthly income/expense summary through the device share sheet or clipboard. Contacts do not receive automatic account access.
4. **Notification Centre (`/notifications`)** – shows upcoming document and vehicle-maintenance deadlines and can request browser notification permission and show reminders on demand.
5. **GPS & Location (`/location`)** – obtains the current location only after the driver presses the button and grants browser permission; supports opening Google Maps and sharing/copying a location link.

## Data and compatibility

- IndexedDB schema is upgraded from version 2 to version 3.
- Existing stores and trip records are preserved; `customers` and `family` stores are added.
- Existing `Trip` records remain compatible. Optional `customerId` is added.
- All new screens are Tamil-first and accessible from the **மேலும் வசதிகள்** screen.

## Important limitations before public release

- Customer and family information is stored only on the current device. There is no cloud sync or multi-driver authentication yet.
- Browser notifications are shown when the user opens the notification centre / requests reminders. Reliable scheduled notifications while the app is closed require push notification infrastructure and a service worker backend.
- GPS is on-demand only. Continuous tracking, route calculation, distance measurement and fare estimation are not included.
- Family sharing uses the system share sheet/clipboard. It does not create family accounts or grant access to private records.
- Payment management records payment status; it does not process or verify UPI payments.

## Run

```bash
npm install
npm run dev
```

## Suggested manual checks

- Add a customer, reload the page, and confirm it remains listed.
- Add a trip linked to a customer and verify the trip is saved as before.
- Add an unpaid trip and mark it received in **பணம் பெறுதல்**.
- Add a family contact and share a monthly summary.
- Add a document / maintenance due date and check **அறிவிப்பு மையம்**.
- Grant location permission and open the location in Google Maps.

## Additional modules – AI Mentor and Driver Community
- `/ai-mentor`: Tamil question/chat interface, optional Tamil browser speech input, current-month income/expense/net calculation from locally stored trips and expenses, basic savings tips, and document expiry guidance from saved document records. This is an offline rule-based assistant, not a connected generative AI service.
- `/community`: Tamil local post feed with categories for general information, safety, local announcements and assistance. Posts can be created and deleted and are stored in IndexedDB on the current device. There is no cross-device/public sharing, moderation, identity verification or real-time updates until a secure backend is added.
