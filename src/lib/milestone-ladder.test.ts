import { describe, expect, it } from 'vitest';

import { createEmptyAppState, createMilestoneReachedAppState } from '@/lib/mock-data';
import type { FocusSession, Journey, Milestone } from '@/lib/models';
import { POMODORO_MINUTES } from '@/lib/progress';

import {
  createAutomaticMilestone,
  deriveMilestoneProgress,
  getAutomaticMilestoneTargets,
  getAwardableJourneyMilestones,
  getEarnedAtForTarget,
  getJourneyMilestoneLadder,
  getMilestonesCrossed,
  reconcileMilestones,
} from './milestone-ladder';

const journey: Journey = {
  id: 'journey-test',
  name: 'Learn Spanish',
  reason: '',
  targetMinutes: 25 * 60,
  status: 'active',
  createdAt: '2026-08-01T09:00:00.000Z',
  updatedAt: '2026-08-01T09:00:00.000Z',
  lastActiveAt: '2026-08-01T09:00:00.000Z',
};

function createSession(id: string, endedAt: string, focusedMinutes = 25): FocusSession {
  return {
    id,
    journeyId: journey.id,
    nextStepId: null,
    plannedMinutes: focusedMinutes,
    focusedMinutes,
    status: 'completed',
    source: 'timer',
    startedAt: new Date(new Date(endedAt).getTime() - focusedMinutes * 60_000).toISOString(),
    endedAt,
    reflection: '',
  };
}

describe('milestone ladder', () => {
  it.each([
    {
      label: '1 hour',
      targetMinutes: 60,
      expectedTargets: [25, 60],
    },
    {
      label: '10 hours',
      targetMinutes: 10 * 60,
      expectedTargets: [25, 75, 125, 250, 500, 600],
    },
    {
      label: '25 hours',
      targetMinutes: 25 * 60,
      expectedTargets: [25, 75, 125, 250, 500, 750, 1_000, 1_250, 1_500],
    },
    {
      label: '1,000 Pomodoros',
      targetMinutes: 1_000 * POMODORO_MINUTES,
      expectedCount: 46,
      expectedFirstTargets: [25, 75, 125, 250, 500, 750, 1_000, 1_250],
      expectedLastTargets: [24_375, 25_000],
    },
    {
      label: '1,000 hours',
      targetMinutes: 1_000 * 60,
      expectedCount: 102,
      expectedFirstTargets: [25, 75, 125, 250, 500, 750, 1_000, 1_250],
      expectedLastTargets: [59_375, 60_000],
    },
    {
      label: '10,000 hours',
      targetMinutes: 10_000 * 60,
      expectedCount: 966,
      expectedFirstTargets: [25, 75, 125, 250, 500, 750, 1_000, 1_250],
      expectedLastTargets: [599_375, 600_000],
    },
    {
      label: 'partial Pomodoro',
      targetMinutes: 62.5,
      expectedTargets: [25, 62.5],
    },
    {
      label: 'zero',
      targetMinutes: 0,
      expectedTargets: [],
    },
    {
      label: 'exact checkpoint',
      targetMinutes: 250,
      expectedTargets: [25, 75, 125, 250],
    },
  ])('keeps the $label ladder positive, unique, ordered, and bounded by the exact target', ({
    targetMinutes,
    expectedTargets,
    expectedCount,
    expectedFirstTargets,
    expectedLastTargets,
  }) => {
    const targets = getAutomaticMilestoneTargets(targetMinutes);

    expect(targets).toEqual([...new Set(targets)].sort((left, right) => left - right));
    expect(targets.every((target) => target > 0 && target <= targetMinutes)).toBe(true);

    if (expectedTargets !== undefined) expect(targets).toEqual(expectedTargets);
    if (expectedCount !== undefined) expect(targets).toHaveLength(expectedCount);
    if (expectedFirstTargets !== undefined) {
      expect(targets.slice(0, expectedFirstTargets.length)).toEqual(expectedFirstTargets);
    }
    if (expectedLastTargets !== undefined) {
      expect(targets.slice(-expectedLastTargets.length)).toEqual(expectedLastTargets);
    }
    if (targetMinutes > 0) expect(targets.at(-1)).toBe(targetMinutes);
  });

  it('creates quick early wins, small regular checkpoints, and an exact final target', () => {
    const defaultTargets = getAutomaticMilestoneTargets(1_000 * 25);

    expect(defaultTargets.slice(0, 8)).toEqual([25, 75, 125, 250, 500, 750, 1_000, 1_250]);
    expect(defaultTargets.at(-2)).toBe(24_375);
    expect(defaultTargets.at(-1)).toBe(25_000);
    expect(defaultTargets).toHaveLength(46);
    expect(
      defaultTargets
        .slice(8)
        .every((target, index, targets) => index === 0 || target - targets[index - 1] === 625)
    ).toBe(true);
    expect(getAutomaticMilestoneTargets(60)).toEqual([25, 60]);
    expect(getAutomaticMilestoneTargets(1_375)).toEqual([
      25, 75, 125, 250, 500, 750, 1_000, 1_250, 1_375,
    ]);
    expect(getAutomaticMilestoneTargets(0)).toEqual([]);
  });

  it('keeps generated labels factual and canonical existing records stable', () => {
    const generated = createAutomaticMilestone(journey.id, 25);
    const existing: Milestone = {
      id: 'legacy-25-minutes',
      journeyId: journey.id,
      name: 'First practice',
      targetFocusedMinutes: 25,
      earnedAt: '2026-08-02T09:25:00.000Z',
    };

    expect(generated.name).toBe('First Pomodoro');
    expect(getJourneyMilestoneLadder(journey, [existing])[0]).toEqual(existing);
  });

  it('does not award an obsolete unearned exact checkpoint after a target increase', () => {
    const oldJourney = { ...journey, targetMinutes: 300 };
    const oldExactMilestone = getJourneyMilestoneLadder(oldJourney, []).at(-1);
    if (oldExactMilestone === undefined) throw new Error('Expected an exact old target milestone');

    const raisedJourney = { ...oldJourney, targetMinutes: 325 };
    const awardable = getAwardableJourneyMilestones(raisedJourney, [oldExactMilestone]);

    expect(awardable.map(({ targetFocusedMinutes }) => targetFocusedMinutes)).toEqual(
      getAutomaticMilestoneTargets(raisedJourney.targetMinutes)
    );
    expect(awardable.some(({ targetFocusedMinutes }) => targetFocusedMinutes === 300)).toBe(false);
  });

  it('backfills missing checkpoints from the earliest chronological countable session', () => {
    const state = createEmptyAppState();
    state.journeys = [journey];
    state.focusSessions = [
      createSession('later', '2026-08-03T09:00:00.000Z'),
      createSession('earlier', '2026-08-01T09:00:00.000Z'),
      createSession('middle', '2026-08-02T09:00:00.000Z'),
      createSession('short', '2026-08-02T09:00:00.000Z', 4),
    ];

    const reconciled = reconcileMilestones(state);
    const first = reconciled.milestones.find(
      ({ targetFocusedMinutes }) => targetFocusedMinutes === 25
    );
    const second = reconciled.milestones.find(
      ({ targetFocusedMinutes }) => targetFocusedMinutes === 75
    );

    expect(first?.earnedAt).toBe('2026-08-01T09:00:00.000Z');
    expect(second?.earnedAt).toBe('2026-08-03T09:00:00.000Z');
    expect(reconciled.milestones).toHaveLength(9);
  });

  it('preserves earned legacy records while active guidance stays on the target ladder', () => {
    const state = createMilestoneReachedAppState();
    const legacy = state.milestones.find(
      ({ targetFocusedMinutes }) => targetFocusedMinutes === 3_000
    );

    expect(legacy).toBeTruthy();
    const reconciled = reconcileMilestones(state);
    expect(reconciled.milestones).toContainEqual(legacy);
    expect(
      getJourneyMilestoneLadder(reconciled.journeys[0], reconciled.milestones).at(-1)
        ?.targetFocusedMinutes
    ).toBe(reconciled.journeys[0].targetMinutes);
  });

  it('derives local progress to the next checkpoint and reports all crossed checkpoints', () => {
    const ladder = getJourneyMilestoneLadder(journey, []);
    const progress = deriveMilestoneProgress(ladder, 50);
    const crossed = getMilestonesCrossed(ladder, 0, 80);

    expect(progress.currentMilestone?.targetFocusedMinutes).toBe(75);
    expect(progress.previousTargetMinutes).toBe(25);
    expect(progress.percentage).toBe(50);
    expect(progress.remainingPomodoros).toBe(1);
    expect(crossed.map(({ targetFocusedMinutes }) => targetFocusedMinutes)).toEqual([25, 75]);
  });

  it('uses deterministic chronological ordering for backfilled earned dates', () => {
    const sessions = [
      { ...createSession('b', '2026-08-02T09:00:00.000Z'), endedAt: 'not-a-date' },
      { ...createSession('a', '2026-08-01T09:00:00.000Z'), endedAt: 'also-not-a-date' },
    ];

    expect(getEarnedAtForTarget(sessions, journey.id, 25)).toBe(sessions[1].endedAt);
  });
});
