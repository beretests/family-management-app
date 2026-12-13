# Phase 38 handoff

## Status

Mobile installation is implemented for review on `phase/38-mobile-install`
in `/tmp/family-app-phase-38-mobile-install`. The base is GitHub `main`
at `cc64898`, including the Phase 37 grocery list changes. The original
checkout was clean but one merge behind. The isolated checkout matches the
GitHub merge commit and tree.

## What changed

- `app/manifest.ts`, `app/layout.tsx`, `app/icon.svg`, `lib/app-identity.ts`
  and PNGs in `public/` define the app name, icons and standalone window.
  The launch URL is `/schedule`. The launcher shortcuts lead to Calendar
  and Groceries on devices that support them.
- `app/globals.css` respects screen safe areas. `proxy.ts` excludes the
  public manifest from session processing. Existing screen permissions,
  authentication, data and feature flags are unchanged.
- `components/layout/install-app.tsx`, the app header and landing page
  provide an install button, browser prompts and manual instructions.
- `tests/unit/mobile-*` and `tests/e2e/mobile-install.spec.ts` cover metadata,
  routing, installation and responsive behaviour. Installation steps and
  release checks are in [mobile-install.md](mobile-install.md).

## Verification

- Installed locked dependencies offline with `npm ci --offline --ignore-scripts
--no-audit --no-fund`. The regular offline install hit a sandbox permission
  error during the esbuild post-install check.
- `npm run lint`, `npm run typecheck` and `npm test` passed. All 241 tests
  in 55 files passed, including 12 new tests. Session tests use mocks.
- The standard `npm run build` was blocked by a PostCSS worker trying to
  bind a port. A webpack retry could not read TypeScript CLI output.
  The Next.js 16.3.3 production build passed using temporary local
  settings for worker threads, the TypeScript API and three workers.
  These settings were restored after verification. Inspected the generated
  HTML, manifest response and PNG dimensions.
- Playwright discovered all four new browser tests. This environment blocks
  local server ports and browser startup. The browser tests and physical
  phone checks remain pending. See the device checklist before release.

## Release and follow-up

No new dependencies, migrations, RLS policies, secrets, dashboard steps or
paid services. The existing HTTPS deployment is required. There is no new
offline storage, push service or store distribution. Use a test account to
verify launch, sign-out, normal sign-in, and calendar and grocery access on
iPhone and Android. Retain the earlier Phase 37 requirement to verify its
multiple-list migration on the intended hosted project before release.
No hosted data changes or production deployment were made in this phase.

Recommended commit and PR title — `feat(mobile): enable home-screen installation on Android and iPhone`.

Review the phase diff against `main`. Merge only after owner approval.
After verifying the merged release and matching local branch, remove the
phase worktree and delete the merged branch with normal Git safety checks.
