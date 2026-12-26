# Vetri Payanam

Create a simple mobile app for an auto driver to track daily trips.

App Requirements:

- The app must work fully offline

- The entire UI must be in Tamil language

- The design should be very simple with large buttons and clear text for easy use

Screens:

1. Welcome Screen:

- Show a family god image at the center

- Button: "உள் நுழை" (Enter)

2. Trip Entry Screen:

- Input fields:

  - From (Label: "எங்கிருந்து")

  - To (Label: "எங்கு")

  - Amount (Label: "தொகை")

- Add microphone icon for From and To fields to allow voice input (Tamil speech to text)

- Save button: "சேமி"

3. Data Features:

- Automatically save date and time for each trip

- Store all data locally (offline storage)

- Do not require internet connection

4. Trip List Screen:

- Show today's trips in a list

- Format: From → To | Amount

5. Weekly Summary Screen:

- Calculate total amount for last 7 days

- Display:

  - Total trips count

  - Total amount (₹)

- Show in Tamil

6. Share Feature:

- Add button to share weekly summary

- Format message in Tamil:

  தேதி: (date)

  மொத்த பயணங்கள்: (count)

  மொத்த தொகை: ₹XXXX

- Enable sharing via WhatsApp

7. UI Design:

- Use large fonts

- Use simple colors

- Make it easy for elderly users

- Use icons for microphone, save, and share

Important:

- Ensure the app works smoothly offline

- Use local storage/database

- Keep the navigation very simple

Optional:

- Add daily reminder to enter trips

- Add simple Tamil voice confirmation after saving (like "பதிவு செய்யப்பட்டது")
Improve the Tamil speech-to-text feature:

- Add microphone button beside input fields

- Convert Tamil voice into Tamil text accurately

- Show loading indicator while listening
Improve offline storage:

- Store data securely on device

- Ensure data is not lost after app restart

- Allow retrieval of previous trips anytime
Make the UI more attractive but simple:

- Use card layout for trips

- Highlight total amount in bold

- Add icons for better understanding

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://vetripayanam.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c73f9330-e745-4c58-9352-b321c0ffe095).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
