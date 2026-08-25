# Product Decisions

This file is the authoritative registry for product choices. It separates
confirmed requirements from questions that still need an explicit decision.

## Usage

- Treat confirmed decisions as requirements.
- Do not silently promote recommendations or assumptions to confirmed decisions.
- A pending decision blocks a feature only when it materially affects that
  feature's behavior, acceptance criteria, data model, or user interface.
- When a decision is resolved, move it from `Pending Decisions` to
  `Confirmed Decisions` and record the date.

## Confirmed Decisions

### Product identity

- The product uses `Journey` for a tracked skill, project, or goal, with skills
  as the primary use case.
- The 1,000-hour target is literal.
- One pomodoro represents exactly 25 focused minutes.
- The product is primarily a visual progress tracker supported by a timer.

### Focus sessions

- A session must last at least five minutes to count.
- Partial sessions count after the five-minute minimum.
- Overtime is off by default and must have a safety cap.
- Manual time entry is allowed and must be labeled.
- The timer remains visible during a focus session.
- Focus ratings are not part of version one.

### Progress

- Partial pomodoros are shown proportionally to actual focused minutes.
- Users can change a Journey's final target.
- The full visualization should make large totals feel substantial and visibly
  fill the available progress field.

### 2026-08-05 — Tomato progress units

- Status: Confirmed
- Decision: Every visual Pomodoro progress unit uses a tomato silhouette instead
  of a square. Complete tomatoes are filled Pomodoro Red, partial tomatoes fill
  proportionally from left to right inside a persistent outline, and future
  tomatoes use an unfilled outline. Latest, milestone, newly-earned, selectable,
  and accessible state cues remain distinct.
- Reason: The tomato makes the Pomodoro unit literal and matches the supplied
  Session Complete and Milestone visual references across the project.
- Affects: Shared Pomodoro blocks and grids, previews, legends, Journey progress,
  Session Complete, Milestone detail, retained demos, design documentation, and
  UI verification.

### 2026-08-22 — Tangible automatic milestone ladder

- Status: Confirmed
- Decision: Every Journey uses factual automatic checkpoints at 1, 3, 5, and
  10 Pomodoros; every 10 Pomodoros through 50; every 25 Pomodoros after 50; and
  the exact Journey target as the final milestone. Progress toward the next
  checkpoint is measured from the previously reached checkpoint, while full
  Journey progress remains visible separately.
- Reason: Quick early wins and small later units make a long target feel
  achievable without introducing artificial XP, currencies, or competition.
  A 25-Pomodoro maximum gap stays reachable within a few weeks at one Pomodoro
  per day.
- Affects: Journey creation, saved-data reconciliation and import, target edits,
  session completion, manual activity, Journey summaries and progress, milestone
  detail and sharing, sample data, and milestone verification.

### Next steps

- Each Journey has an ordered list with the current next step at the top.
- Version one does not include due dates.

### Motivation

- Streaks are included.
- A focus session of at least five minutes on any Journey maintains the streak.
- Weekly goals are included.
- Completion animation should be subtle.

### 2026-08-22 — Shareable milestone progress

- Status: Confirmed
- Decision: Earned milestones are shareable in version one through a branded
  progress image and a concise text summary. Use native browser sharing where
  available, with explicit image download and clipboard alternatives.
- Reason: A portable record celebrates real effort and helps users share the
  product organically without adding profiles, competition, or a social
  network.
- Affects: Earned milestone detail, share-card rendering, native sharing,
  clipboard and download fallbacks, accessibility, and milestone verification.

### Business

- The initial version is free, with a possible freemium model later.
- The initial audience is anyone improving a skill or hobby.
- First-month success means the core experience works end to end with few or no
  significant bugs.

## Pending Decisions

Resolve these before implementing a feature they materially affect.

### Focus sessions

- Choose the overtime safety cap; the current range under consideration is two
  to four hours.
- Decide whether break timers belong in version one.

### Progress

- Finalize how the full 2,400-pomodoro journey is grouped and navigated.
- Decide whether milestones can be outcome-based as well as time-based.

### Next steps

- Decide whether users can schedule next steps.
- Decide where and how prominently completed next steps appear.

### Business

- Choose the number of Journeys available on the free tier; the current range is
  one to three.
- Finalize paid-tier boundaries, including additional Journeys and custom timer
  lengths.
- Choose the initial launch channel.

## Decision Record Format

Use this format for future decisions:

```markdown
### YYYY-MM-DD — <decision title>

- Status: Confirmed
- Decision: <what was chosen>
- Reason: <why it was chosen>
- Affects: <features, screens, or data>
```
