import { getFocusSessionLabel } from '@/lib/focus-session-label';
import { deriveMilestoneProgress, getJourneyMilestoneLadder } from '@/lib/milestone-ladder';
import type { AppState, FocusSession, Journey, Milestone, NextStep } from '@/lib/models';
import {
  deriveJourneyProgress,
  getCountableFocusSessions,
  type JourneyProgress,
  POMODORO_MINUTES,
} from '@/lib/progress';

export const POMODOROS_PER_SECTION = 100;
export const RECENT_SESSION_LIMIT = 3;

export interface JourneyBlockContribution {
  sessionId: string;
  date: string;
  focusedMinutes: number;
  contributionMinutes: number;
  nextStepTitle: string | null;
  source: FocusSession['source'];
}

export interface JourneyRecentSession {
  session: FocusSession;
  nextStepTitle: string | null;
}

export interface JourneyMilestoneData {
  sortedMilestones: Milestone[];
  milestoneGoals: Milestone[];
  currentMilestone: Milestone | null;
  nextMilestone: Milestone | null;
  nextMilestonePercentage: number;
  remainingPomodoros: number;
}

export interface JourneyDetailData {
  journey: Journey;
  progress: JourneyProgress;
  sortedMilestones: Milestone[];
  currentMilestone: Milestone | null;
  nextMilestone: Milestone | null;
  nextMilestonePercentage: number;
  remainingPomodoros: number;
  currentStep: NextStep | null;
  nextSteps: NextStep[];
  upcomingSteps: NextStep[];
  recentSessions: JourneyRecentSession[];
  targetBlocks: number;
  totalBlocks: number;
  totalSections: number;
  currentSectionIndex: number;
  currentSectionStart: number;
  currentSectionCount: number;
  milestoneIndexes: number[];
  latestIndex: number | null;
  getBlockContributions(index: number): readonly JourneyBlockContribution[];
}

function compareByPosition(left: NextStep, right: NextStep) {
  return (
    left.position - right.position ||
    left.createdAt.localeCompare(right.createdAt) ||
    left.id.localeCompare(right.id)
  );
}

function getSessionDate(session: FocusSession) {
  return session.endedAt ?? session.startedAt;
}

function getSessionTimestamp(session: FocusSession) {
  const timestamp = Date.parse(getSessionDate(session));
  return Number.isNaN(timestamp) ? Number.MAX_SAFE_INTEGER : timestamp;
}

function compareSessionsChronologically(left: FocusSession, right: FocusSession) {
  return (
    getSessionTimestamp(left) - getSessionTimestamp(right) ||
    left.startedAt.localeCompare(right.startedAt) ||
    left.id.localeCompare(right.id)
  );
}

export function deriveJourneyMilestoneData(
  journey: Journey,
  milestones: readonly Milestone[],
  focusedMinutes: number
): JourneyMilestoneData {
  const sortedMilestones = getJourneyMilestoneLadder(journey, milestones);
  const milestoneGoals = [...sortedMilestones];
  const milestoneProgress = deriveMilestoneProgress(milestoneGoals, focusedMinutes);

  return {
    sortedMilestones,
    milestoneGoals,
    currentMilestone: milestoneProgress.currentMilestone,
    nextMilestone: milestoneProgress.nextMilestone,
    nextMilestonePercentage: milestoneProgress.percentage,
    remainingPomodoros: milestoneProgress.remainingPomodoros,
  };
}

function deriveBlockContributions(
  sessions: readonly FocusSession[],
  nextStepsById: ReadonlyMap<string, NextStep>
) {
  const contributionsByIndex = new Map<number, JourneyBlockContribution[]>();
  let allocatedMinutes = 0;

  for (const session of sessions) {
    let remainingSessionMinutes = session.focusedMinutes;

    while (remainingSessionMinutes > 0) {
      const blockIndex = Math.floor(allocatedMinutes / POMODORO_MINUTES);
      const minutesInBlock = allocatedMinutes % POMODORO_MINUTES;
      const contributionMinutes = Math.min(
        remainingSessionMinutes,
        POMODORO_MINUTES - minutesInBlock
      );
      const contribution: JourneyBlockContribution = {
        sessionId: session.id,
        date: getSessionDate(session),
        focusedMinutes: session.focusedMinutes,
        contributionMinutes,
        nextStepTitle: getFocusSessionLabel(
          session,
          session.nextStepId === null
            ? null
            : (nextStepsById.get(session.nextStepId)?.title ?? null)
        ),
        source: session.source,
      };
      const existingContributions = contributionsByIndex.get(blockIndex);

      if (existingContributions === undefined) {
        contributionsByIndex.set(blockIndex, [contribution]);
      } else {
        existingContributions.push(contribution);
      }

      allocatedMinutes += contributionMinutes;
      remainingSessionMinutes -= contributionMinutes;
    }
  }

  return contributionsByIndex;
}

export function deriveJourneyDetailData(
  state: AppState,
  journeyId: string
): JourneyDetailData | null {
  const journey = state.journeys.find((item) => item.id === journeyId);

  if (journey === undefined) {
    return null;
  }

  const progress = deriveJourneyProgress(journey, state.focusSessions);
  const {
    sortedMilestones,
    milestoneGoals,
    currentMilestone,
    nextMilestone,
    nextMilestonePercentage,
    remainingPomodoros,
  } = deriveJourneyMilestoneData(journey, state.milestones, progress.focusedMinutes);
  const journeySteps = state.nextSteps
    .filter((nextStep) => nextStep.journeyId === journeyId)
    .sort(compareByPosition);
  const currentStep = journeySteps.find((nextStep) => nextStep.status === 'current') ?? null;
  const upcomingSteps = journeySteps.filter((nextStep) => nextStep.status === 'upcoming');
  const chronologicalSessions = getCountableFocusSessions(state.focusSessions, journeyId).sort(
    compareSessionsChronologically
  );
  const nextStepsById = new Map(state.nextSteps.map((nextStep) => [nextStep.id, nextStep]));
  const contributionsByIndex = deriveBlockContributions(chronologicalSessions, nextStepsById);
  const recentSessions = [...chronologicalSessions]
    .reverse()
    .slice(0, RECENT_SESSION_LIMIT)
    .map((session) => ({
      session,
      nextStepTitle: getFocusSessionLabel(
        session,
        session.nextStepId === null ? null : (nextStepsById.get(session.nextStepId)?.title ?? null)
      ),
    }));
  const targetBlocks = Math.ceil(Math.max(0, journey.targetMinutes) / POMODORO_MINUTES);
  const progressBlocks = Math.ceil(progress.focusedMinutes / POMODORO_MINUTES);
  const totalBlocks = Math.max(targetBlocks, progressBlocks);
  const totalSections = Math.ceil(totalBlocks / POMODOROS_PER_SECTION);
  const latestIndex =
    progress.focusedMinutes > 0 ? Math.ceil(progress.focusedMinutes / POMODORO_MINUTES) - 1 : null;
  const currentSectionIndex =
    totalSections === 0
      ? 0
      : Math.min(totalSections - 1, Math.floor((latestIndex ?? 0) / POMODOROS_PER_SECTION));
  const currentSectionStart = currentSectionIndex * POMODOROS_PER_SECTION;
  const currentSectionCount = Math.min(
    POMODOROS_PER_SECTION,
    Math.max(0, totalBlocks - currentSectionStart)
  );
  const milestoneIndexes = milestoneGoals
    .filter((milestone) => milestone.targetFocusedMinutes > 0)
    .map((milestone) => Math.ceil(milestone.targetFocusedMinutes / POMODORO_MINUTES) - 1);

  return {
    journey,
    progress,
    sortedMilestones,
    currentMilestone,
    nextMilestone,
    nextMilestonePercentage,
    remainingPomodoros,
    currentStep,
    nextSteps: journeySteps,
    upcomingSteps,
    recentSessions,
    targetBlocks,
    totalBlocks,
    totalSections,
    currentSectionIndex,
    currentSectionStart,
    currentSectionCount,
    milestoneIndexes,
    latestIndex,
    getBlockContributions: (index) => contributionsByIndex.get(index) ?? [],
  };
}
