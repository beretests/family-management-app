# Install and check the mobile app

Use the HTTPS address your family already uses, after the mobile release has
been deployed. A preview installation stays tied to its preview address.
Use previews only for testing. Install again from the production site for
everyday use.

## Installation

Choose **Install app** from the welcome page or the signed-in menu. On
supported browsers this opens a one-time installation prompt. Dismissing it
leaves the website usable. When no prompt is available, use these steps.

- **iPhone** — In Safari, open Share (sometimes inside the page menu), choose
  Add to Home Screen, enable Open as Web App if available, then tap Add.
  If the option is missing, scroll to Edit Actions in the share sheet.
- **Android** — In Chrome, open the three-dot menu. Choose Install and create
  shortcut or Add to Home screen, then Install. Confirm the installation.
  If Chrome only offers a shortcut, check that you are on the deployed HTTPS
  site, outside an in-app browser, and look for an existing installation.

If the icon opens an ordinary browser tab, check the steps above and confirm
you selected the app installation option. The name follows the deployment’s
existing feature flag. The default is **Family Planner**. With the full app
enabled it is **Family Chore Hub**. Phones may use a shorter label.

## Accounts and connectivity

The icon opens the protected calendar. Sign in with your existing account if
prompted. The normal post-login route still applies, including the dashboard
when the full app is enabled. A family without a completed setup follows the
existing setup flow. No new account or data import is necessary.

Use an internet connection for calendar, groceries, and other family work.
The app adds no service worker, offline copy of family information, push
subscription, or background upload queue. If a connection drops during a save,
reconnect and check the current list or calendar before submitting again.
On shared devices, use the existing profile controls and sign out when done.

## Release checks

Run `npm run test:e2e -- tests/e2e/mobile-install.spec.ts` with the normal
local Playwright setup. It checks metadata, the signed-out launch and the
installation dialog at three phone widths. Browser simulation cannot verify
a device’s installation sheet. On an HTTPS test deployment with test accounts,
check both iPhone Safari and Android Chrome.

1. Verify that the manifest, icons and install help are available before login.
   Confirm no family information appears in public app metadata.
2. Install and open from the icon. Verify the icon is recognizable, the app
   opens without browser controls, and **Install app** is hidden.
3. Sign in, reopen from the icon and confirm the calendar opens. Check that
   calendar navigation and the menu clear the screen edges in both orientations.
4. Open Groceries, confirm a test edit appears in a second signed-in session,
   and verify existing child/parent access rules. Where the launcher offers
   shortcuts, check Calendar and Groceries.
5. Sign out, close and reopen. Confirm authentication is required before family
   data is displayed. Repeat with the normal provider login if enabled.

No new environment variables, dashboard settings, migrations or paid services
are needed. Keep the existing Supabase redirect configuration for the deployed
origin. Preview logins may depend on the project's allowed callback URLs.

## References

- [Apple’s iPhone installation steps](https://support.apple.com/guide/iphone/iphea86e5236/ios)
- [Google’s Android installation steps](https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid)
- [Next.js progressive web apps](https://nextjs.org/docs/app/guides/progressive-web-apps)
