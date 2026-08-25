import { formatFocusedDuration } from './format-focused-duration';
import type { AppState, FocusSession, Journey, Milestone } from './models';
import { getCountableFocusSessions, POMODORO_MINUTES } from './progress';

const TARGET_EPSILON = 1e-7;
const STANDARD_CHECKPOINT_POMODOROS = [1, 3, 5, 10, 20, 30, 40, 50] as const;
const CHECKPOINT_INCREMENT_AFTER_50 = 25;

export interface MilestoneProgressData {
  currentMilestone: Milestone | null;
  nextMilestone: Milestone | null;
  previousTargetMinutes: number;
  percentage: number;
  remainingPomodoros: number;
}

function normalizeTargetMinutes(targetMinutes: number) {
  if (!Number.isFinite(targetMinutes) || targetMinutes <= 0) return 0;

  return targetMinutes;
}

function areSameTarget(left: number, right: number) {
  return Math.abs(left - right) < TARGET_EPSILON;
}

function getTargetKey(targetMinutes: number) {
  return String(Math.round(targetMinutes * 1_000_000) / 1_000_000).replace(/[^0-9]+/g, '-');
}

function getAutomaticMilestoneId(journeyId: string, targetMinutes: number) {
  return `milestone-auto-${journeyId}-${getTargetKey(targetMinutes)}`;
}

function getMilestoneName(targetMinutes: number) {
  if (areSameTarget(targetMinutes, POMODORO_MINUTES)) return 'First Pomodoro';

  return `${formatFocusedDuration(targetMinutes)} focused`;
}

export function getAutomaticMilestoneTargets(targetMinutes: number) {
  const normalizedTargetMinutes = normalizeTargetMinutes(targetMinutes);
  if (normalizedTargetMinutes === 0) return [];

  const targetPomodoros = normalizedTargetMinutes / POMODORO_MINUTES;
  const targets = STANDARD_CHECKPOINT_POMODOROS.filter(
    (pomodoros) => pomodoros * POMODORO_MINUTES < normalizedTargetMinutes + TARGET_EPSILON
  ).map((pomodoros) => pomodoros * POMODORO_MINUTES);

  if (targetPomodoros > 50) {
    for (
      let pomodoros = 75;
      pomodoros < targetPomodoros - TARGET_EPSILON;
      pomodoros += CHECKPOINT_INCREMENT_AFTER_50
    ) {
      targets.push(pomodoros * POMODORO_MINUTES);
    }
  }

  if (!targets.some((target) => areSameTarget(target, normalizedTargetMinutes))) {
    targets.push(normalizedTargetMinutes);
  }

  return [...new Set(targets.map((target) => Math.round(target * 1_000_000) / 1_000_000))].sort(
    (left, right) => left - right
  );
}

export function createAutomaticMilestone(journeyId: string, targetMinutes: number): Milestone {
  return {
    id: getAutomaticMilestoneId(journeyId, targetMinutes),
    journeyId,
    name: getMilestoneName(targetMinutes),
    targetFocusedMinutes: targetMinutes,
    earnedAt: null,
  };
}

function compareMilestones(left: Milestone, right: Milestone) {
  return left.targetFocusedMinutes - right.targetFocusedMinutes || left.id.localeCompare(right.id);
}

function chooseCanonicalMilestone(candidates: readonly Milestone[]) {
  return [...candidates].sort(
    (left, right) =>
      Number(right.earnedAt !== null) - Number(left.earnedAt !== null) ||
      left.id.localeCompare(right.id)
  )[0];
}

function getMilestonesAtTarget(
  milestones: readonly Milestone[],
  journeyId: string,
  targetMinutes: number
) {
  return milestones.filter(
    (milestone) =>
      milestone.journeyId === journeyId &&
      areSameTarget(milestone.targetFocusedMinutes, targetMinutes)
  );
}

export function getJourneyMilestoneLadder(
  journey: Journey,
  milestones: readonly Milestone[]
): Milestone[] {
  return getAutomaticMilestoneTargets(journey.targetMinutes).map((targetMinutes) => {
    const canonical = chooseCanonicalMilestone(
      getMilestonesAtTarget(milestones, journey.id, targetMinutes)
    );

    return canonical ?? createAutomaticMilestone(journey.id, targetMinutes);
  });
}

export function getAwardableJourneyMilestones(
  journey: Journey,
  milestones: readonly Milestone[]
): Milestone[] {
  // Only checkpoints in the current target-aware ladder can be newly awarded.
  // Earned records outside this ladder remain persisted history, but obsolete
  // unearned checkpoints must not come back to life after a target edit.
  return getJourneyMilestoneLadder(journey, milestones);
}

function getSessionTimestamp(session: FocusSession) {
  const timestamp = Date.parse(session.endedAt ?? session.startedAt);
  return Number.isNaN(timestamp) ? null : timestamp;
}

function compareSessionsChronologically(left: FocusSession, right: FocusSession) {
  const leftTimestamp = getSessionTimestamp(left);
  const rightTimestamp = getSessionTimestamp(right);

  if (leftTimestamp !== null && rightTimestamp !== null && leftTimestamp !== rightTimestamp) {
    return leftTimestamp - rightTimestamp;
  }

  if (leftTimestamp === null && rightTimestamp !== null) return 1;
  if (leftTimestamp !== null && rightTimestamp === null) return -1;

  return left.startedAt.localeCompare(right.startedAt) || left.id.localeCompare(right.id);
}

export function getChronologicalCountableSessions(
  sessions: readonly FocusSession[],
  journeyId: string
) {
  return [...getCountableFocusSessions(sessions, journeyId)].sort(compareSessionsChronologically);
}

export function getEarnedAtForTarget(
  sessions: readonly FocusSession[],
  journeyId: string,
  targetMinutes: number
) {
  let focusedMinutes = 0;

  for (const session of getChronologicalCountableSessions(sessions, journeyId)) {
    focusedMinutes += session.focusedMinutes;

    if (focusedMinutes + TARGET_EPSILON >= targetMinutes) {
      return session.endedAt ?? session.startedAt;
    }
  }

  return null;
}

export function reconcileMilestones(state: AppState): AppState {
  let milestones = [...state.milestones];
  let changed = false;

  for (const journey of state.journeys) {
    const ladderTargets = getAutomaticMilestoneTargets(journey.targetMinutes);

    for (const targetMinutes of ladderTargets) {
      const candidates = getMilestonesAtTarget(milestones, journey.id, targetMinutes);

      if (candidates.length > 0) {
        const canonical = chooseCanonicalMilestone(candidates);
        milestones = milestones.filter((milestone) => {
          const isDuplicate =
            milestone.journeyId === journey.id &&
            areSameTarget(milestone.targetFocusedMinutes, targetMinutes) &&
            milestone.id !== canonical.id &&
            milestone.earnedAt === null;

          if (isDuplicate) changed = true;
          return !isDuplicate;
        });
        continue;
      }

      milestones.push(createAutomaticMilestone(journey.id, targetMinutes));
      changed = true;
    }
  }

  for (const journey of state.journeys) {
    const ladder = getJourneyMilestoneLadder(journey, milestones);

    for (const milestone of ladder) {
      if (milestone.earnedAt !== null) continue;

      const earnedAt = getEarnedAtForTarget(
        state.focusSessions,
        journey.id,
        milestone.targetFocusedMinutes
      );

      if (earnedAt === null) continue;

      const milestoneIndex = milestones.findIndex(({ id }) => id === milestone.id);
      if (milestoneIndex === -1) continue;

      milestones[milestoneIndex] = { ...milestones[milestoneIndex], earnedAt };
      changed = true;
    }
  }

  return changed ? { ...state, milestones } : state;
}

export function getMilestonesCrossed(
  milestones: readonly Milestone[],
  previousFocusedMinutes: number,
  updatedFocusedMinutes: number
) {
  return milestones
    .filter(
      (milestone) =>
        milestone.targetFocusedMinutes > previousFocusedMinutes + TARGET_EPSILON &&
        milestone.targetFocusedMinutes <= updatedFocusedMinutes + TARGET_EPSILON
    )
    .sort(compareMilestones);
}

export function deriveMilestoneProgress(
  milestones: readonly Milestone[],
  focusedMinutes: number
): MilestoneProgressData {
  const sortedMilestones = [...milestones].sort(compareMilestones);
  const currentIndex = sortedMilestones.findIndex(
    (milestone) => milestone.targetFocusedMinutes > focusedMinutes + TARGET_EPSILON
  );
  const currentMilestone = currentIndex === -1 ? null : (sortedMilestones[currentIndex] ?? null);
  const nextMilestone = currentIndex === -1 ? null : (sortedMilestones[currentIndex + 1] ?? null);
  const previousTargetMinutes =
    currentIndex === -1
      ? (sortedMilestones.at(-1)?.targetFocusedMinutes ?? 0)
      : currentIndex <= 0
        ? 0
        : (sortedMilestones[currentIndex - 1]?.targetFocusedMinutes ?? 0);
  const targetRangeMinutes =
    currentMilestone === null ? 0 : currentMilestone.targetFocusedMinutes - previousTargetMinutes;
  const completedRangeMinutes =
    currentMilestone === null
      ? 0
      : Math.min(targetRangeMinutes, Math.max(0, focusedMinutes - previousTargetMinutes));

  return {
    currentMilestone,
    nextMilestone,
    previousTargetMinutes,
    percentage:
      currentIndex === -1 && sortedMilestones.length > 0
        ? 100
        : targetRangeMinutes <= 0
          ? 0
          : (completedRangeMinutes / targetRangeMinutes) * 100,
    remainingPomodoros:
      currentMilestone === null
        ? 0
        : Math.ceil(
            Math.max(0, currentMilestone.targetFocusedMinutes - focusedMinutes) / POMODORO_MINUTES
          ),
  };
}
