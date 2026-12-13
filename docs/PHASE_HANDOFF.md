# Phase 39 handoff

## Status

Device-specific install help is ready for review on `phase/39-install-guidance`
in `/tmp/family-app-phase-39-install-guidance`. Base `850884f` on `main`
includes Phase 38 and its home-screen installation support.

## What changed

- `components/layout/install-app.tsx` uses one set of instructions at a time
  on the welcome page and in the signed-in menu. Users can correct the detected
  browser and device. Native prompts and standalone behaviour are preserved.
- `lib/install-guidance.ts` selects a guide using local browser information.
  It handles desktop, tablet, phone and embedded browser cases and suggests
  an alternative when needed. No browser information is stored or sent.
- Tests cover device and browser combinations, browser switching, automatic
  selection on reopen, focus handling, native prompts and unknown devices.
  See [installation checks](mobile-install.md) for device verification.

## Verification

- Installed locked dependencies using the offline cache with scripts disabled.
- `npm run lint`, `npm run typecheck`, and `npm test` passed. All 267 tests
  in 56 files passed, including 32 focused install guidance and dialog tests.
- `npm run build` passed with temporary local settings for worker threads,
  the TypeScript API and three workers. The original configuration is restored.
- Playwright discovered five tests in `tests/e2e/mobile-install.spec.ts`.
  Local execution was blocked at server startup by a denied listen on
  `127.0.0.1:3106`. Check the release on actual devices before deployment.

## Release and follow-up

No changes to credentials, permissions, Supabase, database migrations, Vercel
settings, packages or costs. Browser menus differ by version. Verify the
native prompt and fallback instructions on the HTTPS preview. Merge only
after owner approval. After verifying the merged release, remove the worktree
and delete the merged branch using normal Git safety checks.

Recommended commit and PR title — `feat(install): tailor instructions to the browser and operating system`.
