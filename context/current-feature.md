# Current Feature: Made of Minutes

<!-- One-sentence description of the feature or fix -->

Rebrand the existing Pomodoro app as Made of Minutes and make each focus session feel like a visible contribution to a long-term Journey.

## Status

<!-- Not Started | In Progress | Ready to Commit -->

Ready to Commit

## Goal

<!-- User-visible outcome of the feature -->

Someone learning guitar, writing a novel, studying or building a project can return to their Next step, focus without distraction and see their accumulated effort grow one tomato at a time.

## Acceptance Criteria

**Design selected · implementation verified.** Use the 21-screen Made of Minutes walkthrough as the visual reference. The requested feature start authorizes implementation only.

- [x] **Interaction quality.** Buttons share compact corners and press feedback, menus share selection and focus states, calendar dates stay free of decorative tomatoes, and reduced motion suppresses movement.
- [x] **Visual language.** All 21 screens follow the companion design below. Keep the same information hierarchy and actions in both appearances. The timer and the next action remain easy to spot even with the mascot hidden or motion disabled.
- [x] **Navigation.** Every screen in the inventory is reachable through the stated user flow. Home, Journeys, Focus, Activity and Settings are the five main destinations. Mark the current destination with both shape or weight and color. Preserve in-progress work across navigation. Keep preview tools out of the product.
- [x] **Journey management.** Users can create, switch and edit Journeys, manage ordered Next steps and review history. Retain the existing safeguards for changes during focus, imports and permanent deletion.
- [x] **Activity and preferences.** Users can inspect monthly activity, add missed practice and review their streak, freezes and weekly goal. Preserve the five-minute global streak rule, historical reconciliation and backup controls.

- [x] **Identity.** “Made of Minutes” appears consistently across the app, install and sharing surfaces. “Great things are made of minutes.” introduces a Pomodoro focus and practice tracker. Journey, Next step and Pomodoro retain their meanings.
- [x] **First visit.** A visitor can see how practice accumulates, begin a Journey, resume onboarding or import progress. A clearly labeled example cannot award milestones or affect saved work. Returning users still reach Home.
- [x] **Focus.** From a Journey, users can identify their Next step, confirm or adjust the duration and explicitly start focus. Keep the visible running timer, pause, resume, finish, interruption recovery, manual entry and current overtime safeguards. No new mandatory step or deadline.
- [x] **Collect.** Completion shows credited time and the change to the collection once. One tomato represents 25 focused minutes. Preserve the five-minute session minimum, proportional left-to-right partial fills, red full tomatoes, outlined future tomatoes and separate labels for manual entries. Provide readable totals independent of color.
- [x] **Celebrate and reflect.** Show the next automatic checkpoint separately from the full Journey goal. Make newly earned progress recognizable with or without motion. Keep activity history and past milestones accessible. No penalties for missed days, streak pressure or invented mastery claims.
- [x] **Share by choice.** From an earned milestone, users can preview, share or save a branded card and caption using the original earned value. Nothing posts automatically. The public link opens a fresh start without exposing private Journey data.
- [x] **Usability and continuity.** The approved direction works on phones and desktop, in light and dark appearances, with keyboard, zoom and reduced motion. Existing targets, saved activity, settings, backups and running sessions survive the rebrand.

## Plan

<!-- Implementation steps -->

1. **Design baseline.** Follow the approved 21-screen walkthrough and protect existing data and session behavior.
2. **Shared design and entry (01–06).** Inventory existing routes, components, brand surfaces and stable identifiers. Align design guidance and public copy. Define the shared light and dark palette, typography, controls, tomato artwork and motion states. Apply them to Home, Welcome and onboarding.
3. **Journey management (07–09, 19, 21).** Reuse existing Journey, target and Next step behavior across browsing, detail, editing and guarded deletion. Handle empty and populated states.
4. **Focus and rewards (10–15).** Connect setup, active focus, pause and completion to existing session logic. Reuse credited minutes and earned checkpoint records in the collection, medal and share preview.
5. **Activity and settings (16–18, 20).** Adapt history, manual activity, appearance, motion, weekly goals and backup surfaces. Verify the complete path from a fresh visit through returning with saved work.

6. **Separate self-service evaluation.** Before launch, agree on a privacy-preserving way to distinguish first completed sessions, voluntary returns on later days, milestone previews and sharing actions. Compare return behavior before making monetization decisions. Treat pricing, acquisition and launch as separate proposals.

## Verification

**Verification checklist**

- [x] Check all 21 screens in Chromium, Firefox and WebKit at phone and desktop widths and run a virtual screen reader through each screen.

- [x] Review 01–21 in light and dark modes on desktop and phone. Check normal and reduced motion, keyboard navigation, contrast, long names and labels, 200% zoom, visible focus and a 320px viewport. Check that preview-only controls are absent.
- [x] Follow Welcome → New Journey → Motivation → Choose a target → First Next step → Focus setup. Verify a returning user can switch Journeys, reorder and complete steps, empty the queue and continue later.
- [x] Exercise setup → focusing → paused → resumed → complete → milestone → share preview. Check a non-milestone finish too. The companion and timer respond to the same session state. Cancellation neither shares nor changes credit.
- [x] Check Activity before and after a manual entry, including date boundaries, streaks, weekly goals and freezes. Test Settings changes, retained history after edits, backup recovery and cancellation of deletion. Verify exact-name confirmation on disposable test data only.

- [x] Test first visit, isolated demo, import, draft recovery, returning Home, custom duration, pause/resume and refresh while running. Verify 4 minutes earns nothing, 5 earns a fifth, and 25 earns one tomato with no duplicate credit after reload.
- [x] Verify the 24 → 25 and 29 → 30 examples below. Check keyboard focus, text equivalents, 320px, desktop, 200% zoom, both themes and reduced motion.
- [x] `pnpm check` passes
- [x] `pnpm test` passes
- [x] `pnpm build` passes
- [x] Affected UI verified in the browser, if applicable
- [x] Mobile and desktop verified, if responsive UI changed
- [x] No relevant console errors
- [x] `pnpm exec tsc --noEmit` and `git diff --check` pass. Inspect the prerendered GitHub Pages build under `/1000-pomodoros/`, including title, manifest, canonical URL, social image, and private-page metadata.
- [x] Check the first milestone, 25 hours as a final target, 1,000 Pomodoros, fractional credit, long names, and an older earned milestone. Inspect the PNG and caption. Simulate native sharing, cancellation and fallbacks. Verify the public URL and follow its path on the local production preview in a clean browser context.
- [x] Load pre-rebrand state including an active timer, verify countdown and title restoration, import a legacy backup, round-trip a new export, and reject malformed data safely.

- [x] Select an upcoming step and custom duration, visit Activity and return through Focus. Verify both choices survive and the explicitly started session uses them.
- [x] Select a Journey with no steps from Focus. Show an accurate empty state and a route to add a step, then return to setup without auto-starting.
- [x] Submit a manual duration outside the representable date range. Verify inline feedback, unchanged storage, no exception and successful retry.

## Notes

### Remediation, test and review · 2026-12-24 · Ready to Commit

Reviewed the three findings from December 23 against the dedicated `codex/feature/made-of-minutes` working tree at `7987f269560ccb43ee1580d94df7e04ea6d71bda`. No intervening commits or staged changes. The full feature still has 73 modified tracked files and seven new files listed in the prior review. Only Focus setup, manual session validation, their two test files and this brief changed in this pass.

- **Navigation passes.** In `focus-session-screen.tsx`, a router-scoped draft retains the pending Journey, step and duration during in-app navigation. Explicit links take priority, stale choices resolve against the current Journey and step list, and successful start clears the draft. Unstarted drafts are intentionally memory-only. Saved timers still recover on reload. Two tests exercise the started record, stale step removal and explicit overrides.
- **Focus passes.** An empty Journey offers Add a Next step in place of a picker with no options. The existing Journey editor can add the step. Returning through Focus enables Start without starting a timer. The new empty Journey regression and responsive browser run covered the full path.
- **Activity and preferences pass.** `manual-session.ts` uses the same start-date calculation for validation and creation. Out-of-range dates produce a focused inline minutes error before writing. The new StreakScreen test and browser checks confirmed unchanged data and one successful five-minute retry. No new manual duration cap or schema change.
- **Verification.** Reproduced the three original failures before remediation. One initial combined jsdom run stalled while driving a picker and was stopped. The suite exercises the selected route and real dock, while production browser checks directly exercise both pickers. Node 22.22.0, pnpm 11.12.0. Passed `pnpm check`, `git diff --check`, `pnpm exec tsc --noEmit`, `pnpm test --maxWorkers=2` (507/507 across 43 files), `pnpm build` and `VITE_BASE_PATH=/1000-pomodoros/ pnpm build`. Existing jsdom warnings remain. Tested all three fixes on the prefixed production preview in Chromium, Firefox and WebKit at 320×568 light and 1440×900 dark with reduced motion, using disposable data. All 18 checks passed without page or console errors. Confirmed the selected upcoming step and 37 minutes in the stored session. Repeated keyboard picker dismissal, dialog return focus, grid skip, pause, resume and reload in all three engines.
- **Review verdict.** Local behavior changes only. Rechecked the four source and test edits against the prior review and inspected the complete change inventory. Interaction quality, visual language, Journey management, identity, first visit, collection, celebration, sharing and continuity retain the earlier evidence because their components, packaging, saved data format and timer engine were unchanged. Earlier screen reader and native sharing limitations still apply. All 12 criteria pass. No remaining blockers. Delivery requires a separate request. The prelaunch evaluation in plan step 6 remains a separate decision.

### Feature review · 2026-12-23 · In Progress

Reviewed the working tree on `codex/feature/made-of-minutes` against `7987f269560ccb43ee1580d94df7e04ea6d71bda`. HEAD equals the baseline, with no staged files, 73 tracked changes and seven untracked additions (four companion SVGs, appearance controls, companion component and remembered duration helper). Include all seven when eventually delivering. No package, build, sync or unrelated changes identified. Only this brief changed during review.

**Blocking findings, in priority order**

1. **Medium · Navigation, 10.** In Chromium at 375×812 select the upcoming verse strumming step and 37 minutes. Use Activity → Focus. Setup silently reverts to the F chord step and 25 minutes. Starting now would use unintended settings. The dock opens a bare route in `src/features/journeys/components/app-navigation.tsx:53`. Selection falls back to saved defaults in `src/features/focus/focus-session-screen.tsx:65–88` and duration lives in component state at lines 824–846. Preserve pending choices across dock navigation, revalidate stale IDs and respect explicit Journey links. Add a navigation regression that checks the resulting session.
2. **Medium · Focus, 10.** Change Journey to one with no available steps. The same screen says “Your Next step is set” and “No current Next step”. Start is disabled and Change offers only Close. See `src/features/focus/focus-session-screen.tsx:951,996,1024,1103`. Give accurate guidance and link to that Journey’s step editor. Test returning after adding a step. This conflicting guidance predates the redesign and remains visible in the revised flow.
3. **Low · Activity and preferences, 17.** Enter a description and 1000000000000 focused minutes. The finite number passes `src/features/journeys/manual-session.ts:65–74`, but the computed start at line 107 throws RangeError (“Invalid time value”) before saving. The new Activity entry point shares this existing helper via `src/features/journeys/components/journey-detail-block-dialog.tsx:261–274`. No alert appeared. The session count stayed at 43, then became 44 on a five-minute retry. Validate that the computed date is representable before conversion and cover error, unchanged state and retry. No arbitrary timer limit is required for manual work.

**Evidence and criterion decisions**

- Interaction quality and visual language pass. Shared buttons, selects, `streak-calendar.tsx`, `companion.tsx` and `styles.css` match the recorded 21-screen visual, motion, keyboard and calendar checks.
- Navigation, Focus and Activity and preferences remain open for findings 1–3 respectively. Existing running timer recovery, pause, completion, weekly goal retry and backfill tests passed. They do not cover these setup and validation cases.
- Journey management passes. `journey-detail-screen.tsx`, `settings-screen.tsx` and `repository.ts` have exercised edit, reorder, cancellation, exact-name deletion and retained-history paths. The empty queue is manageable in Journey detail. Finding 2 concerns Focus.
- Identity and First visit pass. `site.ts`, manifest, public metadata, brand assets, campaign copy, `landing-page.tsx` and onboarding match the packaging, sample isolation, draft recovery and returning Home checks.
- Collect and Celebrate and reflect pass. `session-complete-screen.tsx`, `pomodoro-block.tsx` and the earned list in `journey-detail-screen.tsx` were exercised for fractional credit, one-time completion, 24→25, 29→30 and reopening a past checkpoint.
- Share by choice passes. `milestone-share.ts` uses earned fields and a fixed public link. Download and caption inspection and the share dialog suite cover consent, privacy, cancellation and fallbacks. Native sharing was simulated.
- Usability and continuity pass for the specified layouts, keyboard, saved progress and recovery checks. `appearance.tsx`, import controls and v1 repository keys were covered by preference, recovery and backup checks. See the earlier native speech limitations. No claim of full accessibility certification.
- Reused the preceding 503-test run, both builds, 126 samples and earlier visual results. No subsequent application files changed. Checked the verbose suite and browser logs, reran `pnpm check` and `git diff --check`, and exercised the three additional cases on the local production build with disposable data. The earlier clean console result applies to those samples only. No live delivery or implementation changes.

**Next action.** Return to implementation for these findings and regression tests, then repeat feature test and review. Readiness withheld.

### Feature test rerun · 2026-12-23 · In Progress

Tested the working tree of `codex/feature/made-of-minutes` based on `7987f26` against the 21-screen brief. Only this record changed in the project during this action. The existing regression suite includes the previous failures. No new product failures were found. The next action is a separate feature review.

- **Baseline and identity.** Node 22.22.0 and pnpm 11.12.0. Passed `pnpm check` (171 files), `pnpm exec tsc --noEmit`, `git diff --check`, `pnpm test --maxWorkers=2 --reporter=verbose` (503/503 in 43 files), `pnpm build` and `VITE_BASE_PATH=/1000-pomodoros/ pnpm build`. Inspected title, canonical and social URLs, 1200×630 image, manifest identity and noindex tags on all five private destinations. Vitest emitted jsdom scrollTo and empty href warnings. No corresponding errors in production preview.
- **First visit, navigation and Journeys.** In isolated Chromium at 320×568, replay and the sample left stored state unchanged. Created Learn guitar through all four onboarding steps, reloaded the draft, reached Focus setup and returned to Home. All 21 states were exercised on the Pages preview. Journey detail, onboarding and repository tests covered keyboard and pointer reorder, promotion, retry and restoration. Reused the earlier Journey switch, empty queue and edit history walkthroughs because the subsequent focus and presentation changes left their persistence logic unchanged.
- **Focus, collection and celebration.** With disposable v1 state and an accelerated browser clock, Finish early stayed disabled at four minutes. Paused, resumed and reloaded. A five-minute custom timer restored 01:00 in the title and earned 0.2 once. A 25-minute timer restored 21:00 and earned one once. Reload confirmed 24→25 without a new milestone and 29→30 with the earned checkpoint. The running timer suite covered original v1 backup recovery and the repository suite covered cancellation without credit.
- **Sharing.** Opened the 30-Pomodoro record from Earned milestones with 43 already saved. Caption and downloaded 1200×630 PNG showed 12 hours 30 minutes once, omitted the private reason and retained 30 marks. Escape returned focus. Matched the public URL to the fresh local preview path. Session completion and sharing suites covered the first checkpoint, 25-hour and 1,000-Pomodoro targets, partial progress, native share simulation, cancellation and fallback errors. No live share or external publication.
- **Activity, preferences and continuity.** Across all engines tested invalid entry, saving five minutes, picker and dialog Escape, focus return and the grid shortcut. Settings, streak and date suites covered cancellation, weekly goal retry, midnight, freezes and backfill. Malformed JSON left state intact. Export, replacement and reload restored all 43 sessions and the original name. Whitespace around an 80-character name kept deletion disabled. Exact confirmation removed only the disposable second Journey and retained all 43 sessions.
- **Usability.** Repeated the 21 states at 375×812 light and 1440×900 dark in Chromium, Firefox and WebKit. All 126 samples passed overflow, console and automated accessibility checks. Reused the same implementation’s earlier 200% zoom, reduced-motion and screen reader evidence with the limitations recorded below. Earlier test harness retries targeted the wrong dialog, link or duration control and assumed exact minutes after extra elapsed seconds. Repeated with the actual confirmation steps, Earned milestones link, duration radio and a timed five-minute finish. No product changes or relaxed credit assertions.

### Cross-browser and screen reader review · 2026-12-23

- On the production preview under `/1000-pomodoros/`, all 126 samples passed the console and horizontal overflow checks. Chromium 145, Firefox 162 and WebKit 26 each covered 01–21 at 375×812 light and 1440×900 dark. Axe reported no violations for wcag2a, wcag2aa and wcag21aa. Guidepup reached the document or active dialog end in all 21 Chromium phone-width transcripts.
- Fixed lost focus on dialog dismissal in WebKit, isolated open dialogs from background controls, and moved focus to validation errors or Done after Activity submission. Corrected Activity headings, removed a duplicate file picker stop, summarized decorative progress blocks and added a keyboard shortcut past the interactive grid. Running and paused sessions now focus the available action and expose stable region names.
- Rechecked picker dismissal, validation, save and focus return, grid bypass, Add Next step dismissal and timer start, pause, resume and reload in all three engines. macOS VoiceOver in Chrome for Testing announced the grid shortcut, session state, reflection, share dialog, activity controls, editing, export and exact-name deletion instructions. Sampled key controls across the 21 screens. Settings audio captured only the end of the switch announcement. The virtual transcript confirmed Reduce motion and its state. Full native Safari speech, Windows readers and physical phones remain unverified.
- Biome, TypeScript, diff whitespace and the production build passed. Four tests timed out under concurrent load. Two isolated reruns passed all 503 tests across 43 files without timeout changes.

### 21-screen visual review and fixes · 2026-12-23

**Scope and evidence.** Broad remediation because shared controls, layout and navigation affect multiple routes. Reviewed 01–21 with disposable data in a Chromium production preview under `/1000-pomodoros/`. Captured 147 screenshots across 375×812 and 1440×900 in each theme, 320×568 light, 768×1024 light and a real browser zoom of 200% at 1440×900 (720×450 CSS pixels). Used system reduced motion for the dark phone and small phone. No horizontal page overflow, relevant production console errors or automated axe WCAG A/AA violations in the final samples. This is not a screen-reader or cross-browser certification.

- **01–06.** Labeled the visible Pomodoro range on Home. Kept the compact brand header on one line. Aligned onboarding progress bars, fields and actions. Corrected the selected challenge text contrast in both themes.
- **07–09.** Aligned Journey actions and grouped tablet totals below the title. Verified that the name no longer breaks mid-word at 768px. Kept Start accessible with short-screen navigation in the header.
- **10–15.** Gave the task more room in setup. Sized running and paused digits from the timer ring and checked both 25:00 and 240:00 at 200% zoom. Rebalanced completion and milestone headings, checked the share preview and dark overlay.
- **16–21.** Checked connected calendar bands, freezes, dialog focus and keyboard dismissal. Tab reached Add activity, Escape closed the picker and a second Escape returned focus. Checked Reduce motion with Space and Tab to Cancel for an 80-character deletion name. Edit Journey now opens in Settings, returns focus and preserves progress. Backup totals stack on narrow screens.
- **Retest.** Biome checked 171 files, TypeScript and whitespace checks passed, 503 tests passed in 43 files including a new Settings edit regression. A concurrent intermediate build lost a prerender file. The subsequent production build completed. After the final CSS media-query correction, reran Biome, build, desktop and 200% captures and navigation positioning at 320, 640, 720, 768, 1024 and 1440px. Reused the unchanged storage and historical workflow evidence below. No dependencies or deployment changes.
- **Status.** Visual review complete. Keep the feature In Progress pending the separate end-to-end verification and release review. Local evidence is in `minutes-visual-review.html` beside the approved walkthrough.

**Interaction revision.** The user superseded the pill controls, inconsistent menus and calendar mascots. Use one control family, responsive press and selection feedback, keyboard focus, reduced motion, and quiet practice bands. Keep the playful companion for focus and earned rewards. Place Journey selection inside Add activity because the calendar aggregates all Journeys. Recheck the four previous failures alongside the shared controls. Baseline 7987f26, uncommitted feature work preserved.

### Interaction retest and review · 2026-12-23 · In Progress

Shared controls now use compact corners, keyboard focus and press feedback. Desktop navigation moved into the header to keep the calendar clear. Mobile retains the bottom dock. Activity uses connected day markers and moves the Journey choice into Add activity. A field error identifies only the affected input.

The four failures in the earlier report below were addressed. Checked the long-name dialog at 320×568, the light desktop calendar at 1060×780 and keyboard selection in the dark 375×812 dialog. Escape dismissed only the picker and preserved the draft. Reopened the earned 250-minute checkpoint and verified its preview caption. Automated tests verify exact-name confirmation, single-duration sharing and credit to a second Journey. No progress model or storage migration changed.

Biome checked 171 files. TypeScript, 502 tests across 43 files, the production build with VITE_BASE_PATH=/1000-pomodoros/ and git diff --check passed. A hot reload produced a devtools source-line hydration warning during edits. It did not recur on reload. Full 21-screen visual coverage including 200% browser zoom, contrast and reduced motion remains open. No delivery.

<!-- Decisions, blockers, and scope changes -->

**Start checkpoint.** User requested `feature start` against the approved walkthrough on baseline `7987f26`. Work on `codex/feature/made-of-minutes` in the dedicated planning worktree. The other checkout contains unrelated sync work.

**Implementation checkpoint.** The five destinations reuse the existing routes. Activity lives at `/streaks` and reuses the Journey manual-entry form. The dock stays available during setup and hides during active focus. The 21 states include existing screens and dialogs. Appearance and reduced motion are local device preferences, separate from the versioned backup. The previous storage key, export format, target identifiers, install scope and canonical path remain intact.

**Checks during start.** Biome checked 171 files. TypeScript, 495 Vitest tests across 43 files, the production build with `VITE_BASE_PATH=/1000-pomodoros/` and the whitespace check passed. Inspected prerendered public metadata, manifest path, private robots tags and the actual 1200×630 preview. Regression tests cover the isolated replay, goal and appearance controls, private reason editing, adding activity, the caption invitation and the 24, 25, 29 and 30 tomato sections.

**Browser evidence.** Local checks covered Welcome, theme switching, all four onboarding steps, setup, countdown recovery after reload, pause, resume, cancellation and a manual 25-minute entry earning First Pomodoro. A 375×812 check exposed a hidden start action. Moved it ahead of the explanatory preview and confirmed it cleared the dock. Also sampled Activity at 320×568 and Home at 1280×800. No errors appeared in the sampled console. Test data was local to port 3178.

### Feature test · 2026-12-23 · In Progress

Tested the working tree on `codex/feature/made-of-minutes` against `7987f26` and the 21-state brief. This action changed four test files and this brief only. Seven new cases cover legacy timers, goal retry, deletion, historical checkpoints and share output. No product, build setting or delivery changes.

**Results.** Node 22.22.0 and pnpm 11.12.0. `pnpm check` passed for 171 files. `pnpm exec tsc --noEmit` and `git diff --check` passed. Final `pnpm test` ran 502 tests across 43 files. 499 passed and three new regression cases failed. An earlier five-second timeout on the large Journey view did not recur on separate runs. Both `pnpm build` and `VITE_BASE_PATH=/1000-pomodoros/ pnpm build` succeeded. Two earlier Pages attempts timed out connecting to the local prerender server. Reused the successful builds after test-only changes because application and packaging inputs were unchanged.

**Reproducible failures**

1. **Delete Journey, 21.** At 320×568, create an 80-character name using Writing and 73 x characters. Open deletion in Settings. The dialog spans y = −59 to 627 with no internal scrolling. Close is above the screen and Cancel ends at y = 606. Scrolling and Tab leave it clipped. Escape works. Verify again with keyboard and touch after remediation. jsdom cannot test this layout.
2. **Delete Journey, 21.** Enter the correct name surrounded by a space on each side. Delete becomes enabled despite the exact-name requirement. Confirmed on the local production build and in `settings-screen.test.tsx`. Cancel preserved the data. No live data was deleted.
3. **Journey detail and milestone, 08/14.** Open a previously earned milestone via its marked tomato. Only session contributions and manual entry are available. Neither the full collection nor the normal view links to the earned record. The ten-tomato regression in `journey-detail-screen.test.tsx` fails. Browser reproduction used the first tomato after 25 were earned. This also blocks rediscovery of past share cards.
4. **Share, 15.** At 30 tomatoes, “12 hours 30 minutes focused” appears twice in the caption and on the PNG. The unique-duration test in `milestone-share.test.ts` fails. The earned value, date, 30 marks, signature, invitation and public URL were otherwise correct.

**Evidence by flow**

- **Identity, first visit and navigation, 01–07.** Inspected generated title, manifest, canonical URL, 1200×630 social image metadata and private noindex tags under the Pages prefix. The hydrated landing tab shortens the full search title to Made of Minutes. Local production preview on 127.0.0.1 port 4187 opened Welcome on a fresh origin. Exercised replay, read-only sample, legacy import, new Journey, draft reload, both 1,000 options, first Next step, setup and switching. Landing, site and onboarding suites passed. Five destinations worked. Historical milestone navigation remains open.
- **Journeys, 07–09 and 19.** Editing a private reason retained 30 tomatoes after reload. Added a queued step, completed the current one, confirmed promotion and reloaded an empty queue. Existing pointer and keyboard reorder, retry, target and history tests passed. See the history and deletion failures.
- **Focus, collection and rewards, 10–15.** Resumed disposable v1 backups with one second left. The 24→25 transition showed five tomatoes remaining and no milestone, with no duplicate after reload. The 29→30 transition opened the earned 12h 30m record. Started a custom five-minute timer, reloaded at 04:50 with matching title, paused and cancelled. New v1 import and five-minute remount test passed. Completion, partial fills, overtime and sharing simulations exercised error, cancellation, copy and download behavior. Inspected the actual downloaded 1200×630 PNG. Escape restored focus. Validated final sections for 25 hours and 1,000 tomatoes. No external post or live share was made.
- **Activity, preferences and backup, 16–18 and 20.** Four manual minutes were rejected. Five changed 30 to 30.2 with a manual label and no duplicate streak day. Checked month navigation, weekly goals and reduced motion after reload. Simulated a failed goal save and retry. Exported 25 sessions, replaced disposable data, then restored the exported file through confirmation and reloaded. Recovered 10h 25m and weekly goal 10. Invalid backup, freeze and historical reconciliation tests passed.
- **Usability.** Sampled light and dark at 320×568 and 1280×800, plus running focus at 375×812. Checked keyboard focus, Escape, motion suppression and screen-reader labels. No preview console errors or warnings observed. At 640×400 tested the equivalent viewport for 200% zoom. The browser shortcut did not change actual zoom. Full 21-state visual comparison, contrast audit and actual 200% zoom remain open. Native share was simulated in Vitest. Browser checks used local production assets only.

**Next unfinished step.** Remediate the four issues in an implementation action, then rerun verification including the long-name dialog, historical milestones and both share surfaces. Keep review and delivery separate.

**Scope reset.** The writer deadline calculator, interviews, manual planning and US$5 offer are retired. Writing remains one example among many. Preserve the existing local-first app and no-due-dates rule. No recruitment, paid acquisition, analytics integration, billing, account or sync changes, or publication are authorized. Earlier writer research does not establish demand for this product.

**Reference example.** Journey “Learn guitar”, Next step “Practice the G to C chord change”, ready timer 25:00, primary action “Start focus”. Show 24 filled tomatoes and 26 outlines toward 50, representing 10 hours of practice. The previous checkpoint was 20 and the next is 30, so 4 of 10 units in that interval are complete. After 25 more minutes show 25 tomatoes and 10h 25m, with five to go. Celebrate 30 at 12h 30m. Do not treat 25 as an automatic milestone on this Journey.

### Selected design — the focus companion

The approved reference is the interactive **Made of Minutes · App walkthrough** (`minutes-walkthrough.html`, following `made-of-minutes-groove.html`). It supersedes the [Stitch A–F explorations](https://stitch.google.com/projects/9322980471870084912). Apple-inspired restraint guides the controls and typography. Duolingo-inspired warmth comes from the original tomato companion and the pleasure of collecting visible progress.

- **Shell.** Pair the smiling tomato mark and Made of Minutes wordmark with a compact square appearance control. Use Manrope, generous spacing, soft 20–26px corners, subtle elevation, rectangular actions with 10px corners and clear icons with labels. Give each screen one prominent task. Keep bottom navigation quiet and secondary to focus.
- **Appearance.** The light reference uses a mist canvas (#F5F5F7), white surfaces, ink (#18181B) and deep red accents (#CF3032). Dark uses graphite (#101012), raised charcoal (#222226), near-white type (#FAFAFA) and lighter red accents (#FF6665). Invert the high-contrast primary button. Preserve red fruit and green leaves across both modes. Check contrast against actual surfaces.
- **Personality.** Use a small smiling brand mark, a larger headphone-wearing tomato for practice and a gold tomato medal for milestones. The companion can gently nod during focus, rest while paused and smile on completion. Keep the motion subtle. Show a static equivalent when motion is reduced. No guilt, competition or distracting prompts.
- **Responsive layout.** Home pairs Journey copy with the companion. Focus pairs the companion with large, stable tabular digits. On narrow screens stack the companion above the main task. Wrap a ten-tomato strip into two rows of five when necessary. Preserve distinct full, partial, future and newly earned states with equivalent text.
- **Prototype boundary.** The Preview dropdown, mascot size tools, simulated finish, fixed dates and sample numbers are review aids. A screen can be a state or dialog within an existing route. The walkthrough does not prescribe 21 new routes or authorize replacing real safeguards with simulated actions. Confirmed decisions in `context/decisions.md` and existing behavior govern where the mock simplifies a flow.

### Screen inventory

Numbers follow the walkthrough picker. First visits start at 02. Returning users resume at 01 or the existing active-session recovery state.

| ID | Screen | Purpose, visible state and next action |
| --- | --- | --- |
| 01 | Home | Show the current Journey, Next step, duration and companion. Offer focus setup or step management. Show focused time, a checkpoint strip, remaining effort, streak and links to detail and all Journeys. |
| 02 | Welcome | Introduce “Great things are made of minutes.” Show how tomatoes accumulate. Offer Start a Journey, a read-only sample and import. |
| 03 | New Journey | Ask what the person wants to practice, with one name field. Continue to motivation or cancel without creating a partial Journey. |
| 04 | Motivation | Collect a personal reason in the user’s words. Preserve the draft when going back and keep the reason private. |
| 05 | Choose a target | Explain the 25-minute unit. Pair presets and existing custom targets with equivalent time. Preserve the distinction between 1,000 tomatoes and 1,000 hours. |
| 06 | First Next step | Ask for one concrete action. Creating the Journey opens setup without starting the timer. |
| 07 | Journeys | Browse saved Journeys with distinct icons, names, focused time and progress toward each goal. Open a Journey or add another. |
| 08 | Journey detail | Show the complete collection, goal, next checkpoint and earned milestones. Offer the current step, focus, manual entry and editing. Preserve access to earlier progress for large goals. |
| 09 | Next steps | Separate the current action from the ordered queue. Add, rename, reorder, promote, complete or remove steps with keyboard and touch access. Handle an empty queue. |
| 10 | Focus setup | Pair the resting companion with Journey, step and duration. Suggest 25:00 for a fresh session, honor remembered duration and provide adjustment controls and Start focus. |
| 11 | Focusing | Keep the remaining time, current task and Pause prominent. Use quiet companion motion and retain timer recovery, title and completion behavior. |
| 12 | Paused | Freeze the time and motion. Resume at the same remaining time or follow the existing end-session flow. |
| 13 | Session complete | Show the smiling companion, minutes credited, updated total and newly filled tomatoes. Offer Home or the next action, and a milestone only when earned. |
| 14 | Milestone | Present the gold medal, Journey name, earned checkpoint, time and tomato strip. Revisit from detail, preview sharing or return privately. |
| 15 | Share preview | Show the branded image and first-person caption before any external action. Support explicit sharing, download, copy and cancellation. |
| 16 | Activity | Browse months with continuous practice bands and clearly marked freezes, focused time, Pomodoros, streak and freeze information. Review entries and open Add activity. |
| 17 | Add activity | Show the selected Journey, practice date and focused minutes. Validate before saving. Label manual credit, refresh progress and support cancellation. |
| 18 | Settings | Group appearance, reduced motion, weekly goal, saved data and Journey management. Show current values and preserve existing preferences. |
| 19 | Edit Journey | Change name, private motivation or target while retaining history. Support save and cancel. Keep deletion separate from ordinary edits. |
| 20 | Backup | Offer export and import of local progress. Explain replacement, retain confirmation and validation, and leave saved progress intact on failure. |
| 21 | Delete Journey | Identify the selected Journey and explain permanent loss. Keep cancellation prominent. Require the exact Journey name before enabling deletion and respect active-session safeguards. |

**Rebrand details to retain for later review**

- **Entry.** The primary action “Start a Journey” opens the existing Journey flow. Never auto-start. Keep sample and import access secondary. An isolated replay can show one tomato growing to 60 over 25 hours without inventing a 60-unit checkpoint. Show the same information without motion.
- **Challenge.** Present “The 1,000 Pomodoro Challenge” as an optional invitation tied to the existing selectable target of 25,000 minutes (416h 40m). Keep the distinct 1,000-hour target (2,400 Pomodoros), default selection, smaller and custom goals, and existing milestone rules. No enrollment, deadline, or change to saved targets.
- **A milestone worth sharing.** From Session Complete, an earned milestone leads to a preview of a 1200×630 PNG and a concise first-person caption. Lead with the user’s Journey and time at that checkpoint. Keep the milestone, date, accurate tomato section and discreet Made of Minutes signature legible. Use the earned value even after more practice. Never infer session counts or skill mastery from minutes.
- **An invitation back.** The caption includes the brand, “What are you making with your minutes?” and the public landing URL. The card identifies the product even if separated from its caption. Sharing stays voluntary with native file or text sharing, download and copy alternatives, quiet cancellation, and recoverable errors. Include no private route, IDs, motivation, Next steps, or reflections. Only the user initiates a share.
- **Discovery.** Use “Made of Minutes” and “Focus Timer & Practice Tracker” in public search and install copy. Update the manifest, descriptions, Open Graph and Twitter metadata, image alt text, and the actual 1200×630 social image. A shared public link previews an illustrative branded example with no personal data. Preserve canonical and asset URLs, install identity and scope, and private-page indexing restrictions.
- **Campaign copy.** Align `docs/conversion-copy-system.md` and `context/DESIGN.md` with the new identity. Include the store title and subtitle, tagline, invitation, challenge and a proposed “Your first song is made of minutes.” campaign with variants for a first novel, first business, and future self. Draft a short launch post and an example milestone caption that invite the reader to begin. Distinguish examples from real achievements.
- **Continuity.** Existing local Journeys, activity, preferences, timers, and backups remain usable without migration. Preserve storage keys, backup identifiers and version, and the deployed base path. Invalid imports leave progress intact. No user-authored content is renamed.
- **Accessibility.** The new wordmark, copy, replay and sharing controls fit mobile, desktop and zoomed layouts. Provide visible keyboard focus, readable contrast, descriptive labels, and a text equivalent for progress without announcing every animation frame.
- **Stable identity.** Keep the deployed base path and current public URL. No domain purchases, store submissions or launch commitments. Defer pricing, tier limits and channel selection.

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

### 2026-08-24 — Tangible Milestone Ladder and Sharing

- Branch: `codex/feature/tangible-milestone-ladder-and-sharing`
- Summary: Added target-aware milestone ladders, chronological reconciliation and target editing, multiple-crossing completion feedback, milestone detail sharing, deterministic 1200×630 progress cards, native share and clipboard/download fallbacks, and accessible responsive previews.
- Verification: `pnpm check`, `pnpm exec tsc --noEmit`, `pnpm test` (43 files, 488 tests), `pnpm build`, `git diff --check`, focused ladder/share/session tests, and browser checks for ladder boundaries, saved-state matrices, responsive share previews, PNG output, persistence boundaries, and zero console errors passed.

### 2026-08-25 — Landing Page Action Hierarchy Cleanup

- Branch: `codex/feature/landing-page-action-hierarchy-cleanup`
- Summary: Removed the competing sticky-header onboarding CTA, kept the hero and closing Journey actions, and made the saved-progress import utility compact on narrow screens while preserving its accessible name and restore flow.
- Verification: `pnpm check`, `pnpm exec tsc --noEmit`, `pnpm test` (43 files, 488 tests), `pnpm build` (client, SSR, and 13 prerendered routes), `git diff --check`, and clean-origin browser checks at 320×568, 375×812, 768×900, 1440×900, and 640×400 with visible keyboard focus, 44px+ controls, no overflow, and no console warnings or errors passed.
