// @vitest-environment jsdom

import { createMemoryHistory, RouterProvider } from '@tanstack/react-router';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createSeedAppState } from '@/lib/mock-data';
import type { AppState } from '@/lib/models';
import { APP_STORAGE_KEY, createAppExport } from '@/lib/repository';
import { getRouter } from '@/router';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

function createJourneyFreeState(): AppState {
  return {
    ...createSeedAppState(),
    journeys: [],
    nextSteps: [],
    focusSessions: [],
    milestones: [],
    weeklyGoal: null,
    onboardingDraft: null,
    activeTimer: null,
    lastActiveJourneyId: null,
    lastCompletedSessionId: null,
  };
}

async function renderLandingPage(state: AppState) {
  window.localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(state));

  const router = getRouter();
  router.update({ history: createMemoryHistory({ initialEntries: ['/'] }) });
  await router.load();
  render(<RouterProvider router={router} />);

  return router;
}

describe('LandingPage', () => {
  it('replays illustrative progress without recording practice or awarding milestones', async () => {
    await renderLandingPage(createJourneyFreeState());
    const replay = await screen.findByRole('button', { name: 'Replay 25 hours' });
    const original = localStorage.getItem(APP_STORAGE_KEY);
    expect(screen.queryByRole('img', { name: /^Pomodoro 1: complete/ })).toBeNull();
    expect(screen.getByRole('figure', { name: '60 complete pomodoros out of 60' })).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: 'Choose a Made of Minutes backup file' })
    ).toBeNull();
    fireEvent.click(replay);
    expect(screen.getByText('60 tomatoes · 25 hours')).toBeTruthy();
    expect(localStorage.getItem(APP_STORAGE_KEY)).toBe(original);
  });

  it('presents the core promise, product preview, 3-step explanation, and onboarding actions for a Journey-free state', async () => {
    await renderLandingPage(createJourneyFreeState());

    // Hero title & description
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Great things are made of minutes.',
      })
    ).toBeTruthy();
    expect(
      screen.getByText(
        'Choose something that matters. Focus on one clear Next step for 25 minutes, then watch every session build toward it.'
      )
    ).toBeTruthy();

    // The header recedes while the hero and closing section each keep one conversion action.
    const header = screen.getByRole('banner');
    expect(within(header).queryByRole('link', { name: /Start/ })).toBeNull();
    const hero = screen.getByRole('region', {
      name: 'Great things are made of minutes.',
    });
    expect(within(hero).getByRole('link', { name: 'Start a Journey' }).getAttribute('href')).toBe(
      '/onboarding/journey'
    );
    const closingCta = screen.getByRole('region', {
      name: 'What are you making with your minutes?',
    });
    expect(
      within(closingCta).getByRole('link', { name: 'Start a Journey' }).getAttribute('href')
    ).toBe('/onboarding/journey');
    const onboardingLinks = screen.getAllByRole('link', {
      name: 'Start a Journey',
    });
    expect(onboardingLinks).toHaveLength(2);
    expect(
      onboardingLinks.every((link) => link.getAttribute('href') === '/onboarding/journey')
    ).toBe(true);
    expect(screen.getAllByText('Free. No account required.')).toHaveLength(2);

    // Secondary action & header import
    expect(
      screen.getByRole('link', { name: 'Explore a sample Journey' }).getAttribute('href')
    ).toBe('/sample');
    const importButton = within(header).getByRole('button', { name: 'Import saved progress' });
    expect(importButton.getAttribute('aria-label')).toBe('Import saved progress');
    const narrowImportLabel = within(importButton).getByText('Import', { selector: 'span' });
    expect(narrowImportLabel.getAttribute('aria-hidden')).toBe('true');
    expect(narrowImportLabel.className).toContain('sm:hidden');
    const wideImportLabel = within(importButton).getByText('Import saved progress', {
      selector: 'span',
    });
    expect(wideImportLabel.getAttribute('aria-hidden')).toBe('true');
    expect(wideImportLabel.className).toContain('hidden sm:inline');
    expect(screen.queryByRole('button', { name: /Export/ })).toBeNull();

    // Embedded Product Preview Frame checks
    expect(screen.getByText('Example · Learn guitar')).toBeTruthy();
    expect(screen.getByText('Practice the F chord transition')).toBeTruthy();
    expect(screen.getByText('1 tomato · 25:00')).toBeTruthy();
    expect(screen.getByText('60 tomatoes · 25 hours')).toBeTruthy();

    // 3-step Core Loop explanation checks
    expect(screen.getByRole('heading', { level: 2, name: 'How it works' })).toBeTruthy();
    expect(screen.getByText('One thing. 25 minutes. Visible progress.')).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('heading', { level: 3, name: 'Choose a Journey' })).toBeTruthy();
    expect(
      screen.getByText(
        'Name something you want to build, learn, or achieve. Then choose one concrete Next step.'
      )
    ).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'Focus for 25 minutes' })).toBeTruthy();
    expect(
      screen.getByText('Start the timer with your Next step in view and work on that one thing.')
    ).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'See the work add up' })).toBeTruthy();
    expect(
      screen.getByText(
        'Every focused minute fills the next tomato. A full 25-minute session completes one, creating a visible record of your effort.'
      )
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'What are you making with your minutes?',
      })
    ).toBeTruthy();
    expect(
      screen.getByText('Choose something that matters and give it your next 25 focused minutes.')
    ).toBeTruthy();
  });

  it('restores saved progress from the landing page and continues to Home', async () => {
    const router = await renderLandingPage(createJourneyFreeState());
    const input = screen.getByLabelText('Choose a Made of Minutes backup file');
    const backupFile = new File(
      [JSON.stringify(createAppExport(createSeedAppState()))],
      'progress-backup.json',
      { type: 'application/json' }
    );

    fireEvent.change(input, { target: { files: [backupFile] } });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/home');
    });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(JSON.parse(window.localStorage.getItem(APP_STORAGE_KEY) ?? '{}')).toEqual(
      createSeedAppState()
    );
  });

  it('opens the sample Journey only after explicit exploration', async () => {
    const router = await renderLandingPage(createJourneyFreeState());

    // Main page H1 is "Great things are made of minutes.", not "Learn guitar"
    expect(screen.queryByRole('heading', { level: 1, name: 'Learn guitar' })).toBeNull();
    fireEvent.click(screen.getByRole('link', { name: 'Explore a sample Journey' }));

    // Navigates to /sample where H1 is "Learn guitar"
    expect(await screen.findByRole('heading', { level: 1, name: 'Learn guitar' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/sample');

    const savedState = JSON.parse(window.localStorage.getItem(APP_STORAGE_KEY) ?? '{}') as AppState;
    expect(savedState.journeys).toHaveLength(0);
    expect(savedState.nextSteps).toHaveLength(0);
  });

  it('replace-redirects persisted Journey owners to Home', async () => {
    const router = await renderLandingPage(createSeedAppState());

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/home');
    });
    expect(router.history.length).toBe(1);
    expect(router.history.canGoBack()).toBe(false);
    expect(
      screen.queryByRole('heading', {
        level: 1,
        name: 'Great things are made of minutes.',
      })
    ).toBeNull();
  });
});
