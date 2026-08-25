// @vitest-environment jsdom

import { createMemoryHistory, RouterProvider } from '@tanstack/react-router';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createSeedAppState } from '@/lib/mock-data';
import type { AppState, FocusSession, Milestone } from '@/lib/models';
import { APP_STORAGE_KEY } from '@/lib/repository';
import { getRouter } from '@/router';
import { validateSessionCompleteSearch } from '@/routes/focus/complete';

import { formatPomodoroCount, resolveSessionCompletion } from './session-complete-screen';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

function addCompletedSession(
  state: AppState,
  {
    endedAt,
    focusedMinutes = 25,
    id = 'session-just-completed',
  }: { endedAt?: Date; focusedMinutes?: number; id?: string } = {}
) {
  const lastEndedAt = state.focusSessions.at(-1)?.endedAt ?? '2026-07-16T18:00:00.000Z';
  const priorEndTime = new Date(lastEndedAt).getTime();
  const startedAtTime =
    endedAt !== undefined
      ? endedAt.getTime() - focusedMinutes * 60 * 1_000
      : priorEndTime + 5 * 60 * 1_000;
  const endedAtTime = endedAt?.getTime() ?? startedAtTime + focusedMinutes * 60 * 1_000;

  const session: FocusSession = {
    id,
    journeyId: 'journey-learn-guitar',
    nextStepId: 'next-step-f-chord',
    plannedMinutes: focusedMinutes,
    focusedMinutes,
    status: 'completed',
    source: 'timer',
    startedAt: new Date(startedAtTime).toISOString(),
    endedAt: new Date(endedAtTime).toISOString(),
    reflection: '',
  };

  state.focusSessions.push(session);
  state.lastCompletedSessionId = session.id;
  return session;
}

function localNoon(year: number, monthIndex: number, day: number) {
  return new Date(year, monthIndex, day, 12);
}

function addManualSession(
  state: AppState,
  {
    endedAt,
    id,
    journeyId,
  }: {
    endedAt: Date;
    id: string;
    journeyId: string;
  }
) {
  const session: FocusSession = {
    id,
    journeyId,
    nextStepId: null,
    plannedMinutes: 25,
    focusedMinutes: 25,
    status: 'completed',
    source: 'manual',
    startedAt: new Date(endedAt.getTime() - 25 * 60 * 1_000).toISOString(),
    endedAt: endedAt.toISOString(),
    reflection: '',
  };

  state.focusSessions.push(session);
  return session;
}

async function renderComplete(state: AppState, initialEntry = '/focus/complete') {
  window.localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(state));
  const router = getRouter();
  router.update({ history: createMemoryHistory({ initialEntries: [initialEntry] }) });
  await router.load();
  render(<RouterProvider router={router} />);
  return router;
}

function readSavedState() {
  const saved = window.localStorage.getItem(APP_STORAGE_KEY);
  if (!saved) throw new Error('Expected saved app state');
  return JSON.parse(saved) as AppState;
}

describe('Session Complete', () => {
  it('validates a non-empty session ID search parameter', () => {
    expect(validateSessionCompleteSearch({ sessionId: ' session-1 ' })).toEqual({
      sessionId: 'session-1',
    });
    expect(validateSessionCompleteSearch({ sessionId: '   ' })).toEqual({
      sessionId: undefined,
    });
    expect(validateSessionCompleteSearch({ sessionId: 42 })).toEqual({
      sessionId: undefined,
    });
  });

  it('resolves the requested completed session or falls back to the latest valid one', () => {
    const state = createSeedAppState();
    const completedSession = addCompletedSession(state, { focusedMinutes: 7.5 });

    const requested = resolveSessionCompletion(state, completedSession.id);
    const fallback = resolveSessionCompletion(state, 'missing-session');

    expect(requested?.session.id).toBe(completedSession.id);
    expect(fallback?.session.id).toBe(completedSession.id);
    expect(requested?.earnedPomodoros).toBe(0.3);
    expect(requested?.highlightedIndexes).toEqual([43]);
    expect(formatPomodoroCount(requested?.earnedPomodoros ?? 0)).toBe('0.3');
  });

  it('keeps an older completion attributed to its own Pomodoros and milestones', async () => {
    const state = createSeedAppState();
    const requestedSession = addCompletedSession(state);
    const requestedEndedAtTime = new Date(
      requestedSession.endedAt ?? requestedSession.startedAt
    ).getTime();
    const laterSession: FocusSession = {
      ...requestedSession,
      id: 'session-completed-later',
      startedAt: new Date(requestedEndedAtTime + 5 * 60 * 1_000).toISOString(),
      endedAt: new Date(requestedEndedAtTime + 30 * 60 * 1_000).toISOString(),
    };
    const milestoneEarnedLater: Milestone = {
      id: 'milestone-earned-later',
      journeyId: requestedSession.journeyId,
      name: '45 pomodoros',
      targetFocusedMinutes: 1_125,
      earnedAt: laterSession.endedAt,
    };
    state.focusSessions.push(laterSession);
    state.milestones.push(milestoneEarnedLater);
    state.lastCompletedSessionId = laterSession.id;

    const context = resolveSessionCompletion(state, requestedSession.id);

    expect(context?.totalPomodoros).toBe(45);
    expect(context?.highlightedIndexes).toEqual([43]);
    expect(context?.crossedMilestone).toBeNull();

    await renderComplete(state, `/focus/complete?sessionId=${requestedSession.id}`);

    expect(await screen.findByRole('link', { name: /View Journey/ })).toBeTruthy();
    expect(screen.queryByRole('link', { name: /View milestone/ })).toBeNull();
    expect(screen.getByRole('img', { name: 'Pomodoro 44: complete, newly earned' })).toBeTruthy();
    expect(screen.queryByRole('img', { name: /Pomodoro 45:.*newly earned/ })).toBeNull();
  });

  it('renders real multi-pomodoro credit and identifies every newly earned Pomodoro', async () => {
    const state = createSeedAppState();
    const session = addCompletedSession(state, { focusedMinutes: 50 });

    await renderComplete(state, `/focus/complete?sessionId=${session.id}`);

    expect(
      await screen.findByRole('heading', { level: 1, name: '2 Pomodoros added.' })
    ).toBeTruthy();
    expect(screen.getByText('50 minutes of focused time recorded.')).toBeTruthy();
    expect(screen.getByText('Practice the F chord transition')).toBeTruthy();
    expect(screen.getByText('45 of 2,400 Pomodoros for Learn guitar.')).toBeTruthy();
    expect(screen.getByText('2 newly earned Pomodoros are outlined.')).toBeTruthy();
    expect(screen.queryByText(/newly earned blocks?/i)).toBeNull();
    expect(screen.getByRole('img', { name: 'Pomodoro 44: complete, newly earned' })).toHaveProperty(
      'dataset.newlyEarned',
      'true'
    );
    expect(screen.getByRole('img', { name: 'Pomodoro 45: complete, newly earned' })).toHaveProperty(
      'dataset.newlyEarned',
      'true'
    );
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.getByRole('link', { name: /View Journey/ }).getAttribute('href')).toBe(
      '/journeys/journey-learn-guitar'
    );
    expect(screen.getByRole('link', { name: /Focus again/ }).getAttribute('href')).toContain(
      '/focus'
    );
  });

  it('marks the first full Pomodoro and shows the exact custom Journey target', async () => {
    const state = createSeedAppState();
    state.focusSessions = [];
    state.lastCompletedSessionId = null;
    const journey = state.journeys[0];
    if (!journey) throw new Error('Expected a seeded Journey');
    journey.targetMinutes = 90;
    const session = addCompletedSession(state);

    await renderComplete(state, `/focus/complete?sessionId=${session.id}`);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your first Pomodoro is in.' })
    ).toBeTruthy();
    expect(screen.getByText('1 of 3.6 Pomodoros for Learn guitar.')).toBeTruthy();
    expect(screen.getByText('25 minutes of focused time recorded.')).toBeTruthy();
    expect(screen.getByRole('link', { name: /View milestone/ }).getAttribute('href')).toBe(
      '/milestones/milestone-auto-journey-learn-guitar-25'
    );
    expect(screen.queryByRole('link', { name: /View Journey/ })).toBeNull();
    expect(screen.getByRole('link', { name: /Focus again/ })).toBeTruthy();
    expect(screen.getByText('1 of 1 Pomodoros')).toBeTruthy();
  });

  it('marks a partial-Pomodoro exact target in the completion grid', async () => {
    const state = createSeedAppState();
    state.focusSessions = [];
    state.lastCompletedSessionId = null;
    const journey = state.journeys[0];
    if (!journey) throw new Error('Expected a seeded Journey');
    journey.targetMinutes = 60;
    const session = addCompletedSession(state, { focusedMinutes: 60 });

    await renderComplete(state, `/focus/complete?sessionId=${session.id}`);

    expect(await screen.findByText('2.4 of 2.4 Pomodoros for Learn guitar.')).toBeTruthy();
    expect(
      screen.getByRole('img', {
        name: 'Pomodoro 3: partial, 40% filled, milestone, newly earned',
      })
    ).toBeTruthy();
  });

  it('preserves fractional progress and pluralizes partial credit correctly', async () => {
    const state = createSeedAppState();
    const session = addCompletedSession(state, { focusedMinutes: 7.5 });

    await renderComplete(state, `/focus/complete?sessionId=${session.id}`);

    expect(
      await screen.findByRole('heading', { level: 1, name: '0.3 Pomodoros added.' })
    ).toBeTruthy();
    expect(
      screen.getByRole('img', {
        name: 'Pomodoro 44: partial, 30% filled, newly earned',
      })
    ).toBeTruthy();
  });

  it('shows one quiet streak line for the first qualifying timer session on a date', async () => {
    const state = createSeedAppState();
    state.focusSessions = [];
    state.lastCompletedSessionId = null;
    const session = addCompletedSession(state, {
      endedAt: localNoon(2026, 7, 1),
      id: 'session-first-streak-day',
    });

    await renderComplete(state, `/focus/complete?sessionId=${session.id}`);

    expect(
      await screen.findByText('1-day streak · Focus day counted · New personal best.')
    ).toBeTruthy();
  });

  it('does not repeat streak feedback when a manual session on another Journey was saved first', async () => {
    const state = createSeedAppState();
    state.focusSessions = [];
    state.lastCompletedSessionId = null;
    const existingJourney = state.journeys[0];
    if (existingJourney === undefined) throw new Error('Expected a seeded Journey');

    state.journeys.push({
      ...existingJourney,
      id: 'journey-write-novel',
      name: 'Write a novel',
    });

    addManualSession(state, {
      endedAt: localNoon(2026, 7, 1),
      id: 'manual-session-saved-first',
      journeyId: 'journey-write-novel',
    });
    const morningTimer = addCompletedSession(state, {
      endedAt: new Date(2026, 7, 1, 9),
      id: 'morning-timer-after-manual-save',
    });

    const context = resolveSessionCompletion(state, morningTimer.id);
    expect(context?.streakImpact).toMatchObject({
      alreadyCounted: true,
      counted: false,
      state: 'already-counted',
    });

    await renderComplete(state, `/focus/complete?sessionId=${morningTimer.id}`);

    expect(await screen.findByRole('heading', { name: 'Your first Pomodoro is in.' })).toBeTruthy();
    expect(screen.queryByText(/Focus day counted/)).toBeNull();
  });

  it('does not repeat streak feedback when a manual session is appended after a running timer row', async () => {
    const state = createSeedAppState();
    state.focusSessions = [];
    state.lastCompletedSessionId = null;
    const existingJourney = state.journeys[0];
    if (existingJourney === undefined) throw new Error('Expected a seeded Journey');

    state.journeys.push({
      ...existingJourney,
      id: 'journey-write-novel',
      name: 'Write a novel',
    });

    const morningTimer = addCompletedSession(state, {
      endedAt: new Date(2026, 7, 1, 9),
      id: 'timer-row-created-before-manual-save',
    });
    addManualSession(state, {
      endedAt: localNoon(2026, 7, 1),
      id: 'manual-session-appended-while-timer-ran',
      journeyId: 'journey-write-novel',
    });

    const context = resolveSessionCompletion(state, morningTimer.id);
    expect(context).toMatchObject({
      previousFocusedMinutes: 0,
      streakImpact: {
        alreadyCounted: true,
        counted: false,
        state: 'already-counted',
      },
    });

    await renderComplete(state, `/focus/complete?sessionId=${morningTimer.id}`);

    expect(await screen.findByRole('heading', { name: 'Your first Pomodoro is in.' })).toBeTruthy();
    expect(screen.queryByText(/Focus day counted/)).toBeNull();
  });

  it('uses date-neutral streak feedback when a historical completion is revisited', async () => {
    const state = createSeedAppState();
    state.focusSessions = [];
    state.lastCompletedSessionId = null;
    const historicalSession = addCompletedSession(state, {
      endedAt: localNoon(2026, 0, 5),
      id: 'historical-streak-completion',
    });
    addCompletedSession(state, {
      endedAt: localNoon(2026, 0, 6),
      id: 'later-streak-completion',
    });

    await renderComplete(state, `/focus/complete?sessionId=${historicalSession.id}`);

    expect(
      await screen.findByText('1-day streak · Focus day counted · New personal best.')
    ).toBeTruthy();
    expect(screen.queryByText(/Today counts/)).toBeNull();
  });

  it('does not repeat streak feedback for a later same-day timer session', async () => {
    const state = createSeedAppState();
    state.focusSessions = [];
    state.lastCompletedSessionId = null;
    addCompletedSession(state, {
      endedAt: localNoon(2026, 7, 1),
      id: 'session-first-on-date',
    });
    const laterSession = addCompletedSession(state, {
      endedAt: new Date(2026, 7, 1, 13),
      id: 'session-later-on-date',
    });

    await renderComplete(state, `/focus/complete?sessionId=${laterSession.id}`);

    expect(await screen.findByRole('heading', { name: '1 Pomodoro added.' })).toBeTruthy();
    expect(screen.queryByText(/Focus day counted/)).toBeNull();
  });

  it('does not show streak feedback below the five-minute threshold', async () => {
    const state = createSeedAppState();
    state.focusSessions = [];
    state.lastCompletedSessionId = null;
    const session = addCompletedSession(state, {
      endedAt: localNoon(2026, 7, 1),
      focusedMinutes: 4,
      id: 'session-too-short-for-streak',
    });

    await renderComplete(state, `/focus/complete?sessionId=${session.id}`);

    expect(await screen.findByText('4 minutes of focused time recorded.')).toBeTruthy();
    expect(screen.queryByText(/Focus day counted/)).toBeNull();
  });

  it('does not celebrate a malformed history with a duplicated session ID', async () => {
    const state = createSeedAppState();
    state.focusSessions = [];
    state.lastCompletedSessionId = null;
    const session = addCompletedSession(state, {
      endedAt: localNoon(2026, 7, 1),
      id: 'duplicated-completion',
    });
    state.focusSessions.push({
      ...session,
      endedAt: localNoon(2026, 7, 2).toISOString(),
    });

    await renderComplete(state, `/focus/complete?sessionId=${session.id}`);

    expect(await screen.findByRole('heading', { name: 'Your first Pomodoro is in.' })).toBeTruthy();
    expect(screen.queryByText(/Focus day counted/)).toBeNull();
  });

  it('includes a newly earned freeze in the seventh qualifying-day streak line', async () => {
    const state = createSeedAppState();
    state.focusSessions = [];
    state.lastCompletedSessionId = null;
    for (let day = 1; day <= 6; day += 1) {
      addCompletedSession(state, {
        endedAt: localNoon(2026, 7, day),
        id: `session-streak-day-${day}`,
      });
    }
    const rewardSession = addCompletedSession(state, {
      endedAt: localNoon(2026, 7, 7),
      id: 'session-streak-day-7',
    });

    await renderComplete(state, `/focus/complete?sessionId=${rewardSession.id}`);

    expect(
      await screen.findByText(
        '7-day streak · Focus day counted · 1 streak freeze earned · New personal best.'
      )
    ).toBeTruthy();
  });

  it('keeps every affected Pomodoro visible when a session crosses a 100-Pomodoro boundary', async () => {
    const state = createSeedAppState();
    state.focusSessions = Array.from(
      { length: 99 },
      (_, index): FocusSession => ({
        id: `session-before-boundary-${index}`,
        journeyId: 'journey-learn-guitar',
        nextStepId: 'next-step-f-chord',
        plannedMinutes: 25,
        focusedMinutes: 25,
        status: 'completed',
        source: 'timer',
        startedAt: '2026-07-15T18:00:00.000Z',
        endedAt: '2026-07-15T18:25:00.000Z',
        reflection: '',
      })
    );
    state.milestones = state.milestones.map((milestone) =>
      milestone.targetFocusedMinutes <= 2_475 && milestone.earnedAt === null
        ? { ...milestone, earnedAt: '2026-07-15T18:25:00.000Z' }
        : milestone
    );
    const session = addCompletedSession(state, {
      id: 'session-crossing-100-block-boundary',
      focusedMinutes: 50,
    });

    const context = resolveSessionCompletion(state, session.id);

    expect(context?.highlightedIndexes).toEqual([99, 100]);
    expect(context?.gridStartIndex).toBeLessThanOrEqual(99);
    expect((context?.gridStartIndex ?? 0) + (context?.gridRenderLimit ?? 0)).toBeGreaterThan(100);

    await renderComplete(state, `/focus/complete?sessionId=${session.id}`);

    expect(
      await screen.findByRole('img', { name: 'Pomodoro 100: complete, milestone, newly earned' })
    ).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Pomodoro 101: complete, newly earned' })).toBeTruthy();
  });

  it('redirects safely when neither the requested nor latest session context is valid', async () => {
    const emptyState = createSeedAppState();
    emptyState.focusSessions = [];
    emptyState.lastCompletedSessionId = null;
    const emptyRouter = await renderComplete(emptyState, '/focus/complete?sessionId=missing');

    await waitFor(() => expect(emptyRouter.state.location.pathname).toBe('/home'));
    cleanup();

    const missingStepState = createSeedAppState();
    const session = addCompletedSession(missingStepState);
    missingStepState.nextSteps = [];
    const missingStepRouter = await renderComplete(
      missingStepState,
      `/focus/complete?sessionId=${session.id}`
    );

    await waitFor(() => expect(missingStepRouter.state.location.pathname).toBe('/home'));
  });

  it('keeps reflection collapsed initially and persists up to 280 characters independently', async () => {
    const state = createSeedAppState();
    const session = addCompletedSession(state);
    await renderComplete(state, `/focus/complete?sessionId=${session.id}`);

    expect(
      await screen.findByRole('heading', { level: 1, name: '1 Pomodoro added.' })
    ).toBeTruthy();

    const reflectionToggle = screen.getByRole('button', {
      name: /Add a short reflection/,
    });
    expect(reflectionToggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('textbox', { name: 'What did you accomplish?' })).toBeNull();

    fireEvent.click(reflectionToggle);
    const reflection = screen.getByRole('textbox', { name: 'What did you accomplish?' });
    const value = 'x'.repeat(280);
    expect(reflection.getAttribute('maxlength')).toBe('280');
    fireEvent.change(reflection, { target: { value } });
    fireEvent.click(screen.getByRole('button', { name: 'Save reflection' }));

    expect(await screen.findByText('Reflection saved.')).toBeTruthy();
    const savedSession = readSavedState().focusSessions.find(({ id }) => id === session.id);
    expect(savedSession).toMatchObject({
      focusedMinutes: 25,
      reflection: value,
      status: 'completed',
    });
  });

  it('routes the primary action to a crossed milestone and preserves restart selections', async () => {
    const state = createSeedAppState();
    const session = addCompletedSession(state);
    const crossedMilestone: Milestone = {
      id: 'milestone-learn-guitar-1250-minutes',
      journeyId: session.journeyId,
      name: '1,250 focused minutes',
      targetFocusedMinutes: 1_250,
      earnedAt: null,
    };
    state.milestones.push(crossedMilestone);
    session.focusedMinutes = 200;
    session.plannedMinutes = 200;

    await renderComplete(state, `/focus/complete?sessionId=${session.id}`);

    expect((await screen.findByRole('link', { name: /View milestone/ })).getAttribute('href')).toBe(
      '/milestones/milestone-auto-journey-learn-guitar-1250'
    );
    const restartHref = screen.getByRole('link', { name: /Focus again/ }).getAttribute('href');
    expect(restartHref).toContain('/focus');
    expect(restartHref).toContain('journeyId=journey-learn-guitar');
    expect(restartHref).toContain('nextStepId=next-step-f-chord');
  });
});
