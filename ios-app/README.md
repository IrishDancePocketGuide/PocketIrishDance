# iPhone app (App Store)

This folder turns the Pocket Irish Dance web app into an iPhone app with
[Capacitor](https://capacitorjs.com). The app itself is still the web app in the folder above:
change those files as usual, and the next iPhone build picks them up.

No Mac is needed. Builds run on Apple's tools in GitHub's cloud:

- **iPhone app - check it builds** runs by itself when files change.
- **iPhone app - send to Apple** (Actions tab > Run workflow) builds, signs and uploads a new
  version to App Store Connect / TestFlight. It needs four secrets; see the top of
  `.github/workflows/ios-release.yml`.

What the iPhone app adds on top of the website:

- Everything is inside the app, so it works offline from the first launch.
- Feis reminders: a notification a week before and the evening before a feis.
- Shamrock reminders (off until a parent turns them on): one friendly notification at 5pm if a dancer has no practice logged for 3 days.
- The iPhone share sheet for invites, and for saving backup files to Files, AirDrop or email.
- Apple's rating request, a moment after a new result is saved (3+ results, at most every 4 months).
- Real iPhone haptics for wins, games and quiz answers.
- One-time in-app purchases through Apple (see below).
- Swipe from the left edge to go back, a dark and tinted app icon, and it reopens on the last screen.
- Game sounds follow the silent switch.
- No "draft" or "coming soon" notes: Apple turns down apps that look unfinished.

App ID: `com.pocketirishdance.app`. Icons and launch screen come from `assets/`
(regenerate with `npx capacitor-assets generate --ios`).

Invite links and fresh feis listings use `publicUrl` in `config.js` (https://pocketirishdance.com/).

## In-app purchases

`pay.js` sells four one-time extras with Apple's in-app purchase (plugin `@capgo/native-purchases`).
Create each in App Store Connect > the app > In-App Purchases as a **Non-Consumable** (Pocket Verified is a yearly subscription), with exactly these
Product IDs:

| Extra | Product ID | Price |
|---|---|---|
| Dress boutique | `com.pocketirishdance.app.boutique` | $5.00 |
| Wig upgrade | `com.pocketirishdance.app.wigs` | $3.00 |
| Publication Library | `com.pocketirishdance.app.library` | $5.00 |
| Pocket Verified | `com.pocketirishdance.app.verified` | $10.00 a year (**auto-renewable subscription**, 1 year, in its own subscription group) |

Apple needs the Paid Apps agreement, bank and tax details signed in App Store Connect before purchases work.
Restore purchases is in Settings and on each locked screen.

## App Review sign-in

Apple's reviewers can't receive emailed codes. Typing `reviewEmail` from `config.js`
(appreview@pocketirishdance.com) on the sign-in screen asks for a password instead. Create that user in
Supabase > Authentication > Users > Add user (Auto Confirm on), and give Apple the email and password in
App Store Connect > App Review Information.
