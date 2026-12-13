# Install and check the web app

Use the HTTPS address your family already uses, after the mobile release has
been deployed. A preview installation stays tied to its preview address.
Use previews only for testing. Install again from the production site for
everyday use.

## Installation

Choose **Install app** on the welcome page or in the signed-in menu. Confirm
the browser prompt if it appears. If you dismiss it, you can keep using the
site. If there is no prompt, the app shows one set of steps for your browser
and device. You can change **Browser and device** to see a different guide.
Closing the dialog resets your choice.

The app uses the browser’s local device information only when showing help.
Some tablets report a desktop browser, and some browsers disguise their
identity. If the app cannot identify your device, pick a guide from the list.
If you opened the page inside another app, use your regular browser instead.

| Device             | Installation help                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| iPhone and iPad    | Use the Share menu in Safari, Chrome, Edge, or Firefox. Choose Add to Home Screen. In Safari, enable Open as Web App when offered. |
| Android            | Chrome, Edge, Firefox, and Samsung Internet have separate instructions. Choose installation when offered.                          |
| Windows            | Use Chrome or Edge. Recent Firefox versions also offer a web apps button in the address bar.                                       |
| Mac                | Use Chrome or Edge, or choose File → Add to Dock in Safari on macOS Sonoma 14 or later.                                            |
| Linux and ChromeOS | In Chrome, look for the install icon in the address bar or use the Cast, save, and share menu.                                     |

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
installation dialog at three phone widths and one desktop width. Browser simulation cannot verify
a device’s installation sheet. On an HTTPS test deployment with test accounts,
check iPhone Safari, Android Chrome, and a desktop browser.

1. Verify that the manifest, icons and install help are available before login.
   Confirm no family information appears in public app metadata.
2. When no browser prompt is available, check the detected selection. Choose
   another browser and verify the steps change. Close and reopen the dialog
   to confirm automatic selection returns.
3. Install and open from the icon. Verify the icon is recognizable, the app
   opens without browser controls, and **Install app** is hidden.
4. Sign in, reopen from the icon and confirm the calendar opens. Check that
   calendar navigation and the menu clear the screen edges in both orientations.
5. Open Groceries, confirm a test edit appears in a second signed-in session,
   and verify existing child/parent access rules. Where the launcher offers
   shortcuts, check Calendar and Groceries.
6. Sign out, close and reopen. Confirm authentication is required before family
   data is displayed. Repeat with the normal provider login if enabled.

No new environment variables, dashboard settings, migrations or paid services
are needed. Keep the existing Supabase redirect configuration for the deployed
origin. Preview logins may depend on the project's allowed callback URLs.

## References

- [Apple’s iPhone installation steps](https://support.apple.com/guide/iphone/iphea86e5236/ios)
- [Google’s Android installation steps](https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid)
- [Next.js progressive web apps](https://nextjs.org/docs/app/guides/progressive-web-apps)
- [Apple’s Mac installation steps](https://support.apple.com/en-ca/104996)
- [Chrome on computers](https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DDesktop)
- [Microsoft Edge installation steps](https://support.microsoft.com/en-us/edge/install-manage-or-uninstall-apps-in-microsoft-edge)
- [Firefox on Windows](https://support.mozilla.org/en-US/kb/web-apps-firefox-windows)
- [Firefox on Android](https://support.mozilla.org/en-US/kb/use-web-apps-firefox-android)
- [Firefox on iPhone and iPad](https://support.mozilla.org/en-US/kb/add-website-shortcut-your-home-screen-ios)
- [Samsung Internet installation instructions](https://developer.samsung.com/automation/progressive-web-app.html)
