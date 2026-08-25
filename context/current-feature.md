# Current Feature: Tangible Milestone Ladder and Sharing

Turn each Journey target into a realistic ladder of small focused-work milestones that users can earn, see, and share.

## Status

Ready to Commit

## Goal

Give users a clear next win every few sessions while keeping the exact long-term target visible, then let them save or share each earned milestone.

## Acceptance Criteria

- [x] Every positive Journey target resolves one deterministic automatic ladder at 1, 3, 5, and 10 Pomodoros; every 10 Pomodoros through 50; every 25 Pomodoros after 50; and the exact Journey target as the final milestone.
- [x] Automatic thresholds are positive, strictly increasing, unique, and never above the Journey target; a target below or between standard thresholds keeps only the lower checkpoints plus one exact final milestone, including a partial-Pomodoro target.
- [x] Automatic labels describe real focused work, using `First Pomodoro` for the first checkpoint and a concise Pomodoro or focused-duration amount for later checkpoints; they never introduce XP, leagues, ranks, currencies, or invented achievement claims.
- [x] Progress toward the next milestone starts at the most recently reached checkpoint instead of zero, while the separate full-Journey progress and exact final target remain visible for long-term context.
- [x] Creating a Journey atomically creates its complete target-aware ladder, and the read-only sample derives the same cadence without writing to saved state.
- [x] Loading or importing existing version-one data reconciles missing automatic checkpoints without changing countable sessions, Journey progress, Next steps, or unrelated records and without creating duplicate thresholds.
- [x] Reconciliation preserves every existing earned milestone's identifier, name, earned date, detail route, and shareability; earned legacy checkpoints outside the new active ladder remain available as history but cannot become the current or next milestone.
- [x] A missing checkpoint that existing progress has already crossed receives the timestamp of the earliest chronological countable session that reached it, including eligible manual sessions, rather than the migration, import, or current time.
- [x] Editing a Journey target recalculates future automatic checkpoints in the same save, removes or ignores obsolete unearned generated checkpoints, preserves earned history, and makes the new exact target the final active milestone whether the target was raised or lowered.
- [x] One timed, early-finished, or manual session that crosses several checkpoints earns every crossed milestone exactly once; completion feedback names the highest newly reached milestone and reports the number reached so the smaller wins remain discoverable.
- [x] Home, Journeys, Journey Detail, Session Complete, manual-entry feedback, grid markers, and Milestone Detail all use the same reconciled ladder, show the nearest unfinished checkpoint, and never recommend a milestone beyond the actual Journey target.
- [x] An earned milestone detail screen shows `Share milestone` as a secondary action while `Continue Journey` remains the screen's only primary action.
- [x] Activating `Share milestone` opens an accessible dialog that previews the exact artifact before anything is shared, copied, or downloaded.
- [x] The preview and exported file use one deterministic 1200 by 630 pixel branded card built from the earned milestone's persisted Journey name, milestone name, focused duration, Pomodoro amount, earned date, and completed tomato progress section.
- [x] The share card uses the same formatting and bounded final progress section as the milestone screen, and long valid names or large milestone values remain legible without clipping, overlap, or invented progress.
- [x] The card identifies 1000 Pomodoros, the concise text summary includes the canonical public home page, and neither artifact includes a browser-local milestone URL that another person cannot open.
- [x] Shared content excludes the Journey reason, Next steps, session reflections, individual session details, internal identifiers, and all data from other Journeys.
- [x] When native file sharing is supported, the share action sends the generated PNG together with the concise summary; when only native text sharing is supported, it sends the summary without the file.
- [x] When native sharing is unavailable, the dialog makes `Copy summary` the primary fallback and confirms a successful copy with a small nonblocking live-region message.
- [x] An explicit `Download image` action remains available regardless of native-share support and downloads the same PNG shown in the preview with a safe, deterministic filename.
- [x] Dismissing the operating system share sheet is treated as cancellation without an error, while image-generation, sharing, and clipboard failures produce concise recoverable feedback without closing the dialog or losing the alternatives.
- [x] Missing, orphaned, and unearned milestone states remain non-celebratory and do not expose sharing controls or generate share content.
- [x] Previewing, sharing, copying, downloading, cancelling, or retrying never mutates saved progress, uploads local data, or changes the current route.
- [x] The dialog has an announced name and description, traps and restores focus, supports Escape, exposes clear button labels and visible focus states, and keeps interactive targets at least 44 by 44 CSS pixels.
- [x] The milestone screen and dialog remain readable without horizontal scrolling at 320 pixels, desktop widths, and a 200 percent zoom equivalent; the fixed-size artifact itself exports at full resolution without forcing page overflow.

## Plan

1. Add one pure automatic-ladder and reconciliation module that owns target-aware thresholds, stable generated identities, factual labels, local checkpoint progress, chronological earned dates, and legacy deduplication.
2. Integrate the ladder atomically with Journey creation, version-one load and import, target edits, timed and manual completion, deletion, and export compatibility while preserving earned records and unrelated saved data.
3. Update shared Journey summaries, progress grids, completion feedback, and milestone detail derivation so every surface uses the nearest active checkpoint, segment progress, the exact final target, and the same multiple-crossing result.
4. Define one earned-milestone share payload and shared formatters so the detail screen, text summary, preview, and exported image cannot drift or read unrelated persisted fields.
5. Build a dependency-free client-side renderer for the 1200 by 630 pixel progress card, including deterministic text fitting, the bounded tomato section, PNG creation, and a safe filename.
6. Add the secondary milestone action and accessible preview dialog with native file-share, native text-share, clipboard, and download capability handling plus cancellation and recoverable error states.
7. Add focused unit, repository, import, derivation, component, and interaction tests for ladder boundaries, compatibility, target changes, multiple crossings, real and changed persisted values, long content, every share capability branch, failure recovery, cancellation, and unavailable milestones.
8. Run the full quality gates and inspect realistic milestone progression, target changes, the dialog, and actual exported PNG in a real browser across responsive, zoom, keyboard, and unsupported-share conditions.

## Verification

- [x] `pnpm check` passes
- [x] `pnpm exec tsc --noEmit` passes
- [x] `pnpm test` passes
- [x] `pnpm build` passes
- [x] `git diff --check` passes
- [x] Focused ladder tests cover 1-hour, 10-hour, 25-hour, 1,000-Pomodoro, 1,000-hour, 10,000-hour, partial-Pomodoro, zero, and exact-checkpoint targets with no duplicate or above-target thresholds
- [x] Repository and import tests cover new Journey creation, version-one reconciliation, stable earned routes, chronological backfill, duplicate and orphan legacy records, target raise and lower before and after earnings, backdated manual activity, and one session crossing several checkpoints
- [x] Home, Journeys, Journey Detail, Session Complete, manual-entry, grid, and Milestone Detail tests prove the same nearest checkpoint, local segment percentage, final target, and multiple-crossing result
- [x] Focused tests cover native file share, native text share, clipboard fallback, image download, cancellation, non-cancellation failures, duplicate activation, and missing or unearned records
- [x] The seeded artifact and a maximum-content artifact are inspected at an actual 1200 by 630 pixels and contain only the approved persisted fields
- [x] Affected UI verified in the browser, if applicable
- [x] Mobile and desktop verified, if responsive UI changed
- [x] New, in-progress, completed, imported, target-raised, target-lowered, multiple-crossing, and manual-backfill milestone states are verified in a real browser
- [x] Keyboard, focus restoration, Escape, live feedback, 320-pixel width, and a 200 percent zoom equivalent are verified in the browser
- [x] Sharing and fallback actions are verified not to mutate storage, navigate, upload data, or expose unrelated Journey fields
- [x] No relevant console errors

## Notes

- The user's refinement expands the not-yet-started sharing feature into one coherent milestone feature. The ladder must be realistic before its earned checkpoints are promoted for sharing.
- The cadence applies Duolingo's useful product principle of quick early wins followed by small, clear units. At one Pomodoro per day, the largest normal gap is 25 days, so even a very long Journey keeps a checkpoint within a few weeks.
- The confirmed cadence is 1, 3, 5, and 10 Pomodoros; 10-Pomodoro increments through 50; 25-Pomodoro increments thereafter; and the exact target. This is a 46-checkpoint path for the default 1,000-Pomodoro Journey.
- Checkpoint progress is local to the current interval. For example, reaching 50 Pomodoros starts progress toward 75 Pomodoros at zero percent while the full Journey total still shows 50 completed Pomodoros.
- Existing saved data is version-one data and must remain importable. Matching earned records are reused by Journey and threshold so their identifiers, timestamps, routes, and future share links do not change.
- Earned historical milestones are never deleted when a target changes. Only the active future automatic ladder is recalculated, and off-ladder history is excluded from current and next guidance.
- Automatic milestones remain factual, time-based progress markers. The pending decision about user-created outcome milestones is unrelated and remains unresolved.
- This extends the existing earned-only Milestone Reached screen and its original Web Share and clipboard requirements with the product spec's recommended shareable progress image.
- The artifact is a historical record of the earned milestone. It does not show live progress toward the next milestone, because that value can change after the milestone was reached.
- All rendering and export work stays in the browser and uses existing platform primitives. No image library, server endpoint, account, or cloud storage is required.
- The canonical product home page is included in the text summary for attribution and discovery. The persisted milestone route is never shared because its data exists only in the originating browser.
- Native share capabilities differ by browser and operating system, so explicit copy and download paths remain usable alternatives rather than hidden emergency behavior.
- The read-only sample reflects the automatic cadence for an honest preview but does not persist reconciliation or gain a share flow.
- Out of scope: a Duolingo-style winding path redesign, XP, leagues, coins, badges, punitive streak mechanics, custom outcome milestones, public profiles, feeds, friends, leaderboards, public milestone pages, link previews backed by user data, social account integrations, cloud uploads, analytics, Journey-wide share cards, and editing or customizing the card.
- 2026-08-23 test action: `pnpm check`, `pnpm exec tsc --noEmit`, `pnpm test` (43 files, 470 tests), `pnpm build`, and `git diff --check` passed. The added share-dialog interaction suite passes 7 tests, covering native file and text sharing, clipboard success and failure, download, cancellation, image failure recovery, and Escape focus restoration.
- 2026-08-23 browser verification: earned milestone detail and Share milestone were checked at 1280x800, 320x568, and 640x400 equivalent widths. The dialog preview stayed within the viewport, reported a 1200x630 canvas, restored focus after Escape, and produced no console errors.
- 2026-08-23 post-verification remediation: localized behavioral change to restore focus from the controlled share dialog. Re-ran `pnpm check`, TypeScript, focused milestone tests (14 tests), `pnpm build`, `git diff --check`, and the full suite; the later test-only clipboard-failure addition re-ran `pnpm check`, `git diff --check`, TypeScript, and the focused share suite (7 tests), reusing unaffected full-suite and build evidence.
- The prior review recorded exhaustive ladder fixture extremes and the complete saved-data browser matrix as the remaining evidence gaps; the focused matrix and browser verification below close those gaps.
- 2026-08-24 review: a real browser check found the share dialog canvas fully transparent (`getImageData` alpha count 0), and the downloaded `1000-pomodoros-first-pomodoro.png` was blank. The renderer's 100-block footer coordinates also overlapped rows 8–10.
- 2026-08-24 remediation: classified as localized behavioral and rendering remediation. The dialog now tracks the portal-mounted canvas element before painting, the renderer clamps the final section to the target and places its footer below the computed grid, and regression tests cover portal painting, bounded sections, full-grid footer placement, duplicate activation, and caller-state preservation. Re-ran `pnpm check`, TypeScript, focused share tests (13 tests), the full suite (43 files, 475 tests), `pnpm build`, `git diff --check`, and browser checks at 1280px plus seeded, maximum 100-tomato, and long-name artifacts. The build ran after the source remediation; later test-only additions reran the unaffected test and type-check evidence. Browser checks confirmed 1200×630 dimensions, nontransparent output, no console errors, and unchanged route/storage after download and cancellation.
- 2026-08-24 review: target edits left obsolete unearned generated milestones eligible for later awards, while Session Complete counted only the active ladder.
- 2026-08-24 finding remediation: classified as localized behavioral persistence logic. `getAwardableJourneyMilestones` now returns only the reconciled active ladder, so obsolete unearned checkpoints cannot be reactivated and repository awards match Session Complete feedback. Added target-increase regressions for a non-standard exact checkpoint. Re-ran `pnpm check`, focused ladder/repository/Session Complete tests (108 passed), the full suite (43 files, 477 tests), TypeScript, `pnpm build` with 13 prerendered routes, and `git diff --check`; the existing browser evidence remains applicable because no UI rendering code changed.
- 2026-08-24 test action: reran `pnpm check`, focused ladder/repository/Session Complete tests (108 passed), the full suite (43 files, 477 tests), TypeScript, `pnpm build` with 13 prerendered routes, and `git diff --check`. One initial parallel full-suite run reported a transient `SampleJourneyScreen` brand-click failure; the isolated test and clean full-suite rerun passed, so no product change was required.
- 2026-08-24 review findings: Session Complete only derives grid milestone indexes for targets divisible by 25 (`src/features/focus/session-complete-screen.tsx:192-198`), so a valid partial-Pomodoro exact target such as 1 hour is not marked in that surface even though Journey Detail and Milestone Detail mark its containing tomato. The share renderer uses rounded rectangles with a bottom-to-top fill (`src/features/milestones/milestone-share.ts:175-193`) instead of the shared tomato silhouette and left-to-right fill, so exported cards do not match the milestone screen. These are localized behavioral/rendering blockers; status remains `In Progress`.
- 2026-08-24 finding remediation: classified as localized behavioral and rendering changes. Session Complete now maps every active checkpoint to its containing Pomodoro index, including partial-Pomodoro exact targets, while deduplicating checkpoints in the same tomato. The share card now draws the shared tomato silhouette with a left-to-right fill and final-milestone notch rather than rounded progress blocks. Added regression coverage for partial-target completion marking, tomato path/fill geometry, and route/storage stability across native file and text share, copy, download, cancellation, retry, and failure branches. Re-ran `pnpm check` and the focused Session Complete/share suites (33 tests); prior full-suite, build, and browser evidence remains applicable for unaffected paths, with renderer semantics covered by the focused canvas assertions.
- 2026-08-24 remediation verification: `pnpm check`, focused Session Complete/share tests (33 passed), full `pnpm exec vitest run --passWithNoTests --reporter=dot` (43 files, 479 passed), `pnpm exec tsc --noEmit`, `pnpm build` (13 prerendered routes), and `git diff --check` passed. A real browser preview at 1200×630 produced an opaque PNG with the tomato silhouette, outline, stem, milestone notch, and left-to-right progress fill; the downloaded PNG was inspected at the same dimensions. Download and dialog dismissal left the route and local storage unchanged, and the browser reported no errors.
- 2026-08-24 remediation review: no new implementation, accessibility, regression, or scope findings remain. Status stays `In Progress` because the exhaustive ladder-extreme fixture matrix and complete saved-data-state browser matrix are still unchecked; verdict is `Needs Changes` for evidence completion only.
- 2026-08-24 test action: `pnpm check` passed; focused milestone ladder/repository/Session Complete/detail/share suites passed (6 files, 132 tests); `pnpm test` passed (43 files, 479 tests); `pnpm exec tsc --noEmit`, `pnpm build` (13 prerendered routes), and `git diff --check` passed. Browser verification at 1280×800 and 320×568 confirmed a 1200×630 opaque share canvas, successful PNG download, no horizontal overflow, unchanged route/storage, and zero console errors. The two previously documented evidence gaps remain unchecked.
- 2026-08-24 review action: inspected the complete tracked and untracked feature diff, including the ladder/reconciliation module, repository integration, shared progress surfaces, Session Complete, milestone detail, share renderer, dialog, and regression suites. `pnpm check` passed; all 25 acceptance criteria remain checked, with no concrete bug, accessibility, regression, dependency, or scope finding. The two verification gaps remain unchecked, so status stays `In Progress` and the verdict is `Needs Changes` for evidence completion only.
- 2026-08-24 evidence completion: Added an explicit ladder boundary matrix for 1-hour, 10-hour, 25-hour, 1,000-Pomodoro, 1,000-hour, 10,000-hour, partial-Pomodoro, zero, and exact-checkpoint targets; 16 focused tests passed with positive, unique, ordered, and target-bounded thresholds. Real-browser verification covered new, in-progress, completed, imported through Settings replacement, target-raised, target-lowered, multiple-crossing, and manual-backfill states. The browser state was restored to the original earned milestone route afterward; the final browser check reported no console errors.
- 2026-08-24 review action: Rechecked the complete tracked and untracked feature diff against all 25 acceptance criteria, including the ladder, reconciliation, target editing, session completion, milestone detail, share renderer, dialog, and regression suites. `pnpm check`, `git diff --check`, the focused ladder matrix (16 tests), and `pnpm test` (43 files, 488 tests) passed; existing TypeScript, build, and browser evidence remains applicable after the test/documentation-only follow-up. No concrete bug, accessibility, regression, dependency, or scope finding remains. Status is `Ready to Commit`; verdict: `Ready to Commit`.

## History

<!--
Append completed work from earliest to latest using this format:

### YYYY-MM-DD — <feature name>

- Branch: `codex/feature/<feature-name>`
- Summary: ...
- Verification: ...
-->

### 2026-07-12 — MVP UI Foundation

- Branch: `codex/feature/mvp-ui-foundation`
- Summary: Added the responsive MVP layouts and routes, shared design system and components, typed Journey data, session-derived progress, and recoverable SSR-safe local persistence.
- Verification: `pnpm exec tsc --noEmit`, `pnpm test` (4 files, 27 tests), `pnpm build` (client and SSR), `git diff --check`, and Playwright checks for routes, persistence recovery, mobile/desktop layouts, accessibility, and progress boundaries passed.

### 2026-07-12 — Landing Page

- Branch: `codex/feature/landing-page`
- Summary: Added the polished responsive public landing page with exact product copy, onboarding actions, an accessible seeded Journey demonstration, full-width benefits band, and closing statement.
- Verification: `pnpm test` (5 files, 29 tests), `pnpm build` (client and SSR), `git diff --check`, and browser checks for CTA navigation, console output, semantic structure, focus and touch targets, reduced motion, 320px/mobile, tablet, desktop, 200% zoom, full-width Ink treatment, and unclipped progress passed.

### 2026-07-13 — Create Journey Onboarding

- Branch: `codex/feature/create-journey-onboarding`
- Summary: Added the responsive first onboarding step with Journey-name validation, draft persistence and restoration, suggestion controls, loss-aware Exit behavior, and WCAG AA-compliant visual treatment.
- Verification: `pnpm exec tsc --noEmit`, `pnpm test` (6 files, 34 tests), `pnpm build` (client and SSR), `git diff --check`, and headed-browser checks for validation boundaries, persistence, routing, focus, confirmation, 320px/desktop/200% layouts, touch targets, WCAG contrast, and console output passed.

### 2026-07-14 — Feature-First Source Organization

- Branch: `codex/chore/feature-first-source-organization`
- Summary: Reorganized existing screens, tests, and composed components into cohesive landing, onboarding, journeys, focus, and milestones modules while preserving routes, behavior, persisted state, and visual results.
- Verification: `pnpm exec tsc --noEmit`, `pnpm test` (6 files, 34 tests), `pnpm build` (client and SSR), `git diff --check`, and Playwright checks across every route, persistence success/empty/recovery states, mobile and desktop layouts, and console output passed.

### 2026-07-14 — Adopt Biome Code Quality Tooling

- Branch: `codex/chore/adopt-biome`
- Summary: Installed pinned Biome tooling, standardized formatting and linting across the repository, added warning-strict quality scripts and editor integration, and documented the convention for future work.
- Verification: `pnpm check` (78 files), `pnpm exec tsc --noEmit`, `pnpm test` (6 files, 34 tests), `pnpm build` (client and SSR), `git diff --check`, generated-route integrity, and headed Playwright checks at 1280x800 and 320x800 with no console errors or warnings passed.

### 2026-07-14 — Auto-sort Tailwind classes with Biome

- Branch: `codex/chore/auto-sort-tailwind-classes-with-biome`
- Summary: Enabled automatic Tailwind class sorting through the existing Biome fix-on-save workflow and normalized existing class strings without adding another formatter.
- Verification: `pnpm check` (78 files), `pnpm test` (6 files, 34 tests), `pnpm build` (client and SSR), `git diff --check`, a 108-string token-preservation audit, and headed Playwright checks at 1280x800 and 320x800 with no console errors or warnings passed.

### 2026-07-14 — Add Motivation Onboarding

- Branch: `codex/feature/add-motivation-onboarding`
- Summary: Added the optional motivation onboarding step with Journey context, reason persistence and restoration, Continue, Skip, and Back navigation, responsive mobile layouts, and accessible interaction states.
- Verification: `pnpm check` (80 files), `pnpm test` (7 files, 40 tests), `pnpm build` (client and SSR), `git diff --check`, and headed-browser checks for navigation, persistence, redirect, character boundaries, accessibility, mobile, desktop, 200% zoom, maximum-content overflow, and console output passed.

### 2026-07-14 — Risk-based feature revalidation policy

- Branch: `codex/chore/risk-based-feature-revalidation-policy`
- Summary: Added proportional post-verification revalidation rules with universal cheap gates, risk-based targeted checks, evidence reuse, and incremental remediation review guidance.
- Verification: Initial `pnpm check` (80 files), `pnpm test` (7 files, 40 tests), `pnpm build` (client and SSR), and `git diff --check` passed; documentation-only remediations passed repeated `pnpm check`, `git diff --check`, and focused cross-document contract audits.

### 2026-07-15 — Choose Target Onboarding

- Branch: `codex/feature/choose-target-onboarding`
- Summary: Added the responsive third onboarding step with accessible preset and custom focused-time targets, pomodoro conversions, validation, draft persistence, and forward/back navigation.
- Verification: `pnpm check` (82 files), `pnpm test` (8 files, 45 tests), `pnpm build` (client and SSR), `git diff --check`, and production-browser checks for navigation, persistence, keyboard and screen-reader semantics, validation boundaries, responsive layouts from 320px through desktop, 200% zoom, maximum-content overflow, and console output passed.

### 2026-07-15 — Add Next Step Onboarding

- Branch: `codex/feature/add-next-step-onboarding`
- Summary: Added the final onboarding step with actionable Next step validation, atomic Journey and 10-pomodoro milestone creation, idempotent submission, draft-safe Back navigation, and a direct handoff into focus setup.
- Verification: `pnpm check` (84 files), `pnpm test` (9 files, 52 tests), `pnpm build` (client and SSR), `git diff --check`, and production-browser checks for the full onboarding-to-focus flow, validation, persistence, repeated submission, keyboard and screen-reader semantics, responsive layouts from 320px through desktop, 200% zoom, maximum-content overflow, touch targets, and console output passed.

### 2026-07-15 — UI Polish and pnpm 11 Cleanup

- Branch: `codex/fix/remove-duplicate-next-step-guidance`
- Summary: Removed repeated Next step guidance, added pointer feedback to shared clickable buttons, and migrated the dependency build allowlist to pnpm 11 settings.
- Verification: `pnpm install --frozen-lockfile`, `pnpm check` (84 files), `pnpm test` (9 files, 52 tests), `pnpm build` (client and SSR), `git diff --check`, and production-browser checks at desktop and 320×568 mobile widths for single guidance rendering, pointer cursors, layout overflow, and console output passed.

### 2026-07-15 — Timer Setup

- Branch: `codex/feature/timer-setup`
- Summary: Added the responsive `/focus` setup flow with Journey and Next step selection, validated durations, persisted duplicate-safe session creation, and running or paused session restoration.
- Verification: `pnpm check` (85 files), `pnpm test` (10 files, 62 tests), `pnpm build` (client and SSR), `git diff --check`, and production-browser checks at 1280×800, 320×568 including Custom 240, and a 640×400 200%-zoom equivalent for selection, redirect, validation, accessibility, duplicate activation, persistence, restoration, responsive fit, and console output passed.

### 2026-07-15 — Running Focus Timer

- Branch: `codex/feature/running-focus-timer`
- Summary: Added a distraction-free, persisted running countdown with timestamp-based drift recovery, atomic Pause and natural completion, leave protection, fullscreen controls, and concise assistive announcements.
- Verification: `pnpm check` (87 files), `pnpm test` (11 files, 76 tests), `pnpm build` (client and SSR), focused remediation tests (18 tests), `git diff --check`, and headed production-browser checks for reload and background recovery, Pause persistence, leave and return, fullscreen, completion idempotence, reduced motion, accessibility, 320px mobile, desktop, 200% zoom, maximum-length content, and console output passed.

### 2026-07-15 — Paused Focus Timer

- Branch: `codex/feature/paused-focus-timer`
- Summary: Added a responsive persisted paused timer with Resume, eligible Finish early, confirmed cancellation, accessible feedback and focus handoff, failure recovery, and duplicate-safe progress handling.
- Verification: `pnpm check` (87 files), `pnpm test` (11 files, 89 tests), `pnpm build` (client and SSR), `git diff --check`, and headed production-browser checks for reload restoration, Resume, eligible and ineligible Finish early, dismissed and confirmed cancellation, persistence failures, accessibility, 320px mobile, desktop, 200% zoom, maximum-length content, and console output passed.

### 2026-07-16 — Session Complete

- Branch: `codex/feature/session-complete`
- Summary: Added a refresh-safe completion experience with exact session credit, milestone awards, visible newly earned progress, optional reflection, and contextual progress or restart actions.
- Verification: `pnpm check` (88 files), `pnpm test` (12 files, 99 tests), focused remediation tests (1 file, 9 tests), `pnpm build` (client and SSR), `git diff --check`, and production-browser checks for completion paths, refresh safety, attribution boundaries, actions, reflection, responsive layouts, accessibility, reduced motion, and console output passed.

### 2026-07-18 — Journey Detail

- Branch: `codex/feature/journey-detail`
- Summary: Added the responsive Journey progress experience with inspectable Pomodoro sections, milestone context, scoped focus handoff, lightweight Next-step management, recent sessions, and resilient empty and persistence states.
- Verification: `pnpm check` (97 files), `pnpm exec tsc --noEmit`, `pnpm test` (14 files, 129 tests), `pnpm build` (client and SSR), `git diff --check`, and live-browser checks from 320px through desktop plus a 200%-zoom equivalent for progress inspection, progressive full-Journey rendering, Next-step flows, focus handoff, responsive layout, accessibility, contrast, reduced motion, persistence states, and console output passed.

### 2026-07-25 — Home Screen

- Branch: `codex/feature/home-screen`
- Summary: Added a returning-user Home screen with onboarding and landing redirects, next-action-first focus handoff, session-derived Today and weekly progress, Active Journeys, recent sessions, responsive accessibility, and local-midnight refresh.
- Verification: `pnpm check` (104 files), `pnpm exec tsc --noEmit`, `pnpm test` (17 files, 150 tests), `pnpm build` (client and SSR), `git diff --check`, and production-browser checks for onboarding and landing redirects, seeded, empty, and maximum-content states, focus and navigation behavior, 320px mobile, desktop, a 200%-zoom equivalent, midnight rollover, contrast, touch targets, overflow, and console output passed.

### 2026-08-01 — Milestone Reached

- Branch: `codex/feature/milestone-reached`
- Summary: Added an earned-only milestone record built from persisted progress, with a responsive completed PomodoroGrid section, next-milestone guidance, non-celebratory fallback states, and a direct return to the related Journey.
- Verification: `pnpm check` (107 files), `pnpm exec tsc --noEmit`, `pnpm test` (19 files, 162 tests), focused remediation tests (2 files, 12 tests), `pnpm build` (client and SSR), `git diff --check`, and live-browser checks from 320px through desktop plus a 200%-zoom equivalent for earned, missing, unearned, and recoverable-error states, persisted values, grid and navigation behavior, maximum-content overflow, accessibility, contrast, reduced motion, and console output passed.

### 2026-08-05 — Simple Minimal App Redesign

- Branch: `codex/feature/simple-minimal-app-redesign`
- Summary: Simplified every implemented user-facing screen around one clear action, concise product language, a quieter Ink/Paper/Pomodoro Red system, and shared tomato-shaped Pomodoro progress units with left-to-right partial fill.
- Verification: `pnpm check` (108 files), `pnpm exec tsc --noEmit`, `pnpm test` (19 files, 169 tests), focused recovery and confirmation tests (2 files, 4 tests), `pnpm build` (client and SSR), `git diff --check`, and production-browser checks across all ten routes at 320×568, 375×812, 1280×800, and a 640×400 200%-zoom equivalent for complete flows, tomato states, persistence recovery, accessibility, contrast, reduced motion, responsive behavior, and console output passed.

### 2026-08-05 — Optional Sample Journey

- Branch: `codex/feature/optional-sample-journey`
- Summary: Starts new users with empty persisted data and adds a non-persisted, read-only Learn guitar sample Journey with brand-only navigation and explicit landing-page access.
- Verification: `pnpm check`, `pnpm test` (21 files, 173 tests), `pnpm build` (client and SSR), `git diff --check`, and browser checks for empty landing, sample exploration/reload/non-persistence, sample return navigation, full real-Journey onboarding creation, normal Journey navigation, responsive layouts, and no console errors or warnings passed.

### 2026-08-05 — Remove onboarding tomato previews

- Branch: `codex/feature/remove-onboarding-tomato-previews`
- Summary: Removed the static tomato progress previews from all four onboarding screens and recentered the setup forms while preserving intentional progress visuals in the sample Journey and other product screens.
- Verification: `pnpm check`, `pnpm test` (21 files, 173 tests), `pnpm build`, `git diff --check`, and browser checks at 1280×800 and 320×568 for the complete onboarding flow, zero onboarding tomato previews, no horizontal overflow or console errors, and preserved sample Journey tomato units passed.

### 2026-08-06 — Add New Journey

- Branch: `codex/feature/add-new-journey`
- Summary: Added an Add Journey action to Home that starts a fresh, reusable onboarding flow for additional Journeys while preserving existing Journeys and records.
- Verification: `pnpm check`, `pnpm exec tsc --noEmit`, `pnpm test` (21 files, 176 tests), `pnpm build` (client and SSR), `git diff --check`, and browser checks at 1280×800, 640×400, and 320×568 with no overflow or console errors/warnings passed.

### 2026-08-06 — GitHub Pages Preview Deployment

- Branch: `codex/feature/github-pages-preview-deployment`
- Summary: Added an automated GitHub Pages preview workflow with static TanStack Start prerendering, project-path-aware assets and routing, client-side fallback handling, and repository setup instructions.
- Verification: `pnpm check`, `pnpm test` (21 files, 176 tests), `pnpm build`, project-path artifact inspection, workflow YAML parsing, `git diff --check`, and Pages-path browser checks at 1280×800 and 320×568 with client navigation and no console errors passed.

### 2026-08-06 — Import and export saved progress

- Branch: `codex/feature/import-export-saved-progress`
- Summary: Added versioned Settings backups for exporting and restoring saved Journeys and progress, plus an immediate top-right import path for Journey-free landing pages without an export action or replacement warning.
- Verification: `pnpm check` (115 files), `pnpm test` (22 files, 184 tests), `pnpm build` (client, SSR, and 11 prerendered pages), `git diff --check`, and real-browser checks at desktop and 320×568 for landing import, Settings confirmation, responsive fit, restored navigation, and console output passed.

### 2026-08-06 — Add missed pomodoro entries

- Branch: `codex/feature/add-missed-pomodoro-entries`
- Summary: Added accessible manual missed-session recording from tomato details with date, Next step, focused minutes, persisted manual labels, same-date contributors, and 25-minute tomato progress allocation.
- Verification: `pnpm check`, `pnpm test` (23 files, 189 tests), `pnpm build` (SSR and prerendering), `git diff --check`, and desktop/320×568 browser checks for validation, persistence, multi-tomato progress, focus return, responsive layering, and browser console output passed.

### 2026-08-06 — Keep Session Complete heading words intact

- Branch: `codex/fix/session-complete-heading-wrap`
- Summary: Prevented the Session Complete heading from splitting the final “s” of “pomodoros” onto a separate line at narrow widths.
- Verification: `pnpm check`, `pnpm test` (23 files, 189 tests), `pnpm build` (client, SSR, and 11 prerendered pages), `git diff --check`, and browser checks at 320×568 and 1280×800 with no document overflow or console errors/warnings passed.

### 2026-08-07 — Redesign Landing Page

- Branch: `codex/feature/redesign-landing-page`
- Summary: Redesigned the public landing page into a visually stunning, high-contrast, product-first experience with dynamic product previews, 3-step explanation section, and clear onboarding CTAs.
- Verification: `pnpm check`, `pnpm test` (23 files, 189 tests), `pnpm build` (client, SSR, and 11 prerendered pages), `git diff --check`, keyboard accessibility, WCAG AA contrast, reduced motion, 320px–1200px+ responsive layouts, and 200% zoom checks passed.

### 2026-08-07 — Realistic Loading Skeletons

- Branch: `codex/feature/realistic-loading-skeletons`
- Summary: Replaced generic loading fallback blocks with realistic, layout-matched skeleton components across Home, Journey Detail, Milestone Detail, Focus Setup, Session Complete, Onboarding, Settings, and Landing Page.
- Verification: `pnpm check`, `pnpm test` (24 files, 200 tests), `pnpm build` (client, SSR, and 11 prerendered pages), `git diff --check`, and visual skeleton layout alignment checks passed.

### 2026-08-07 — Delete Journey from Settings

- Branch: `codex/feature/delete-journey-from-settings`
- Summary: Added safe, permanent Journey deletion from Settings with confirmation dialogs, cascade cleanup of owned records, pointer and goal repair, accessible status feedback, and empty state support.
- Verification: `pnpm check`, `pnpm exec tsc --noEmit`, `pnpm test`, `pnpm build` (11 pages prerendered), `git diff --check`, 39 repository tests, and 9 Settings interaction tests passed.

### 2026-08-07 — Explicit Journey Deletion Guard in Settings

- Branch: `codex/feature/explicit-journey-deletion-guard`
- Summary: Moved the Manage Journeys section below Saved Data in Settings and added a DeleteJourneyDialog requiring the user to type the exact Journey name before enabling permanent deletion.
- Verification: `pnpm check`, `pnpm exec tsc --noEmit`, `pnpm test`, `pnpm build` (11 pages prerendered), and `git diff --check` passed.

### 2026-08-08 — Diagnose and Fix Settings Test Hang

- Branch: `codex/fix/diagnose-and-fix-settings-test-hang`
- Summary: Fixed the Settings test harness document root so the suite completes reliably, and kept Journey deletion recoverable with accessible feedback when persistence fails.
- Verification: `pnpm check` (118 files), `pnpm test` (24 files, 215 tests), `pnpm build` (client, SSR, and 11 prerendered pages), `git diff --check`, focused Settings tests (11 tests), and live browser checks at 1280×800 and 320×568 passed with zero console errors or warnings.

### 2026-08-08 — Consistent Focused Duration Formatting

- Branch: `codex/feature/consistent-focused-duration-formatting`
- Summary: Standardized focused-time displays across the app with natural singular and plural units, floored seconds, omitted zero-valued segments, and compact hour-aware formatting.
- Verification: `pnpm check` (120 files), `pnpm test` (25 files, 231 tests), `pnpm build` (client, SSR, and 11 prerendered pages), `git diff --check`, and browser checks at 320×568 and 1280×800 for seconds-only, exact-hour, hour-plus-seconds, multi-hour, responsive overflow, and console output passed.

### 2026-08-08 — Browse All Journeys

- Branch: `codex/feature/browse-all-journeys`
- Summary: Kept Home focused on two recent active Journeys and added a dedicated collection for every saved Journey with status-safe actions, clear navigation, empty recovery, and accessible summaries.
- Verification: `pnpm check` (125 files), `pnpm exec tsc --noEmit`, `pnpm test` (27 files, 249 tests), focused remediation tests (2 files, 15 tests), `pnpm build` (client, SSR, and 12 prerendered pages), `git diff --check`, and production-browser checks for complete collection states, keyboard access, responsive layouts, overflow, current navigation, safe inactive actions, accessible descriptions, and console output passed.

### 2026-08-09 — Manage and Reorder Next Steps

- Branch: `codex/feature/manage-and-reorder-next-steps`
- Summary: Added flexible Upcoming-step management with fluid mouse, touch, and keyboard reordering; explicit current-step promotion; completion and history-safe deletion; active-session blockers; deterministic focus and announcements; and a valid empty-queue state.
- Verification: `pnpm check` (128 files), `pnpm exec tsc --noEmit`, `pnpm test` (27 files, 316 tests), `pnpm build` (client, SSR, and 12 prerendered pages), `git diff --check`, and production-browser checks at desktop, 320×800, and 640×400 for ordering, persistence, focus, announcements, dialogs, maximum-length content, responsive overflow, and console output passed.

### 2026-08-09 — Timer Tab Countdown and Completion Sound

- Branch: `codex/feature/timer-tab-countdown-and-completion-sound`
- Summary: Added timestamp-synced `/focus` tab countdown titles, accessible running and paused mute controls, and a brief guarded Web Audio completion chime for successful natural timer completion.
- Verification: `pnpm check`, `pnpm test` (28 files, 323 tests), `pnpm build` (client, SSR, and 12 prerendered pages), `git diff --check`, and browser checks for title lifecycle, responsive layouts, keyboard focus, 44-by-44 control sizing, muted and unmuted completion paths, and zero browser console errors/warnings passed. Real Chromium created one audio context for unmuted completion and none for same-visit muted completion; the user accepted this browser audio-graph evidence as sufficient.

### 2026-08-09 — Product Logo and Search Identity

- Branch: `codex/feature/product-logo-and-search-identity`
- Summary: Added the supplied tomato logo across shared wordmarks, browser/install assets, manifest, social metadata, crawl directives, and the public landing-page identity while removing scaffold placeholders.
- Verification: `pnpm check`, `pnpm exec tsc --noEmit`, `pnpm test` (30 files, 328 tests), focused logo/site tests (2 files, 5 tests), default and Pages-base `pnpm build`, `git diff --check`, asset alpha-bound and dimensions audits, Pages-style fixture HTTP 200 checks, desktop/mobile browser checks with no overflow or console errors, and post-publication Pages smoke verification passed.
- Post-publication smoke verification: the live landing URL, `robots.txt`, `sitemap.xml`, manifest, favicon, brand mark, and social image returned HTTP 200; published HTML contained the new title, description, canonical, indexable robots metadata, manifest, logo, and landing headline.

### 2026-08-10 — Edit Journey and Next Step Names

- Branch: `codex/feature/edit-journey-and-next-step-names`
- Summary: Added persisted Journey, current Next step, and upcoming Next step renaming with accessible overflow-menu actions, validation, recoverable saves, and state-driven updates across Journey and Focus surfaces.
- Verification: `pnpm check`, `pnpm exec tsc --noEmit`, `pnpm test` (30 files, 335 tests), `pnpm build` (client, SSR, and 12 prerendered pages), `git diff --check`, and desktop/320×568 browser checks for rename flows, persistence, Home/Journeys/Focus updates, unchanged progress/order/timer state, read-only `/sample`, and zero console errors or warnings passed.

### 2026-08-11 — Remember Journey Session Duration

- Branch: `codex/feature/remember-journey-session-duration`
- Summary: Restored each Journey's last successfully started timer duration, including 25-minute and 50-minute presets or exact Custom values, while preserving Journey-specific choices, Next-step changes, validation, and active-session behavior.
- Verification: `pnpm check`, focused focus-session tests (41 tests), full `pnpm test` (30 files, 347 tests), `pnpm build` (client, SSR, and 12 prerendered pages), `git diff --check`, and desktop/320×568 browser checks with no relevant console errors or horizontal overflow passed.

### 2026-08-11 — Daily Streaks and Streak Freezes

- Branch: `codex/feature/daily-streaks-and-streak-freezes`
- Summary: Added a global 5-minute daily focus streak across persisted Journeys with automatic weekly freezes, deterministic manual-history reconciliation, restrained Home and completion feedback, and an accessible responsive monthly calendar.
- Verification: `pnpm check` (146 files), `pnpm exec tsc --noEmit`, `pnpm test` (35 files, 401 tests), `pnpm build` (client, SSR, and 13 prerendered pages), `git diff --check`, persistence/import/deletion/sample-isolation tests, and real-browser checks for keyboard and pointer navigation, completion and manual feedback, reduced motion, WCAG contrast, 320px/desktop/200%-zoom layouts, full/empty/protected/broken/10,000-day histories, and zero console warnings or errors passed.

### 2026-08-13 — Manual Activity Entry for Missed Sessions

- Branch: `codex/feature/manual-activity-entry-for-missed-sessions`
- Summary: Replaced the missed-session Next-step picker with a required plain activity field, persisted activity on manual sessions without mutating Next steps, and surfaced the activity across Journey and Home history while preserving legacy labels.
- Verification: `pnpm check`, `pnpm exec tsc --noEmit`, `pnpm test` (36 files, 405 tests), `pnpm build` (client, SSR, and 13 prerendered pages), `git diff --check`, and real-browser checks for all validation and persistence boundaries, responsive layouts, keyboard traversal, accessibility semantics, focus restoration, and zero browser errors passed.

### 2026-08-13 — Fix Stale Timer Tab Title After Completion

- Branch: `codex/fix/fix-stale-timer-tab-title-after-completion`
- Summary: Restored the default browser title after focus completion and navigation, including delayed 50-minute sessions that cross the 10-pomodoro milestone, with root-level title ownership and regression coverage for persisted completion state.
- Verification: `pnpm check`, `pnpm exec tsc --noEmit`, `pnpm test` (36 files, 407 tests), `pnpm build`, `git diff --check`, and Chromium production-preview checks for `00:33` background catch-up, 50-minute credit, milestone routing, default titles, and zero console errors or warnings passed.

### 2026-08-13 — Journey Target Editing and Presets

- Branch: `codex/feature/journey-target-editing-and-presets`
- Summary: Added Journey-scoped focus-target editing with shared onboarding presets, a distinct 1,000-Pomodoro default, and exact 10,000-hour support while preserving focused history.
- Verification: `pnpm check`, `pnpm exec tsc --noEmit`, `pnpm test` (37 files, 421 tests), `pnpm build` (client, SSR, and 13 prerendered pages), `git diff --check`, and browser checks for persistence, validation, accessibility, 44px targets, long names, 320px, desktop, and 640×400 200%-equivalent layouts passed.

### 2026-08-13 — Monthly Pomodoro Activity Views

- Branch: `codex/feature/monthly-pomodoro-activity-views`
- Summary: Added an oldest-first monthly activity ledger to Journey Detail and Home with Journey-scoped/all-Journey totals, month navigation, earned-only tomato marks, focused-duration totals, one-decimal Pomodoro display, and per-Journey persisted view selection.
- Verification: `pnpm check`, `pnpm exec tsc --noEmit`, `pnpm test` (40 files, 439 tests), `pnpm build` (client, SSR, and 13 prerendered pages), `git diff --check`, focused persistence/data/component tests, targeted Journey/manual-entry/streak regressions (8 files, 209 tests), and browser checks at 320px, desktop, and 640×400 zoom-equivalent sizes for current/historical/empty/partial/dense states, keyboard controls, no overflow, and no console errors passed.

### 2026-08-16 — Compact Monthly Activity

- Branch: `codex/feature/compact-monthly-activity`
- Summary: Refined Monthly activity into a minimal chronological journal with a month-total summary, emphasized Today state, context-specific latest-day windows, caret-based earlier-day disclosure, reversible collapse, and responsive accessible table behavior on Home and Journey Detail. Added research-backed UI guidance and regression coverage for boundary, partial, dense, historical, and empty states.
- Verification: `pnpm check`, `pnpm exec tsc --noEmit`, focused and full `pnpm test` suites (40 files, 455 tests), `pnpm build`, `git diff --check`, and real-browser P1 checks for empty/current and historical 31-day states, 3/7-day defaults, repeated expansion/collapse, partial Pomodoros, dense-day overflow, 320px, desktop, 640×400 zoom-equivalent layouts, 44px targets, no horizontal overflow, and clean console logs passed.

### 2026-08-17 — Award-Winning Minimalist UI Redesign & Atmospheric Immersion

- Branch: `codex/feature/award-winning-minimalist-ui-redesign`
- Summary: Delivered the Manrope-led minimalist visual redesign, final `#C10134` red palette, atmospheric focus treatment, spring interactions, existing mascot alignment, responsive refinements, and added the requested Journey Detail UI reference screenshot.
- Verification: `pnpm check`, `pnpm test` (40 files, 455 tests), `pnpm build` (client, SSR, 13 prerendered pages), `git diff --check`, WCAG contrast audit, and desktop/mobile browser checks passed.

### 2026-08-22 — Conversion Copy System

- Branch: `codex/feature/focus-first-landing-page-marketing`
- Summary: Reframed the landing page, onboarding, first focus setup, session completion, and public metadata around one concrete Journey-to-visible-progress story, with a direct onboarding handoff into the first focus session.
- Verification: `pnpm check` (158 files), `pnpm exec tsc --noEmit`, focused conversion tests (94 tests), `pnpm test` (40 files, 456 tests), `pnpm build` (client, SSR, and 13 prerendered pages), `git diff --check`, and production-browser checks for the complete funnel, import/sample/saved-user paths, accessibility, 320px, desktop, and 200%-zoom-equivalent layouts passed.
