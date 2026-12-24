// @vitest-environment jsdom

import { createMemoryHistory, RouterProvider } from '@tanstack/react-router';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reconcileMilestones } from '@/lib/milestone-ladder';
import { createEmptyAppState, createSeedAppState } from '@/lib/mock-data';
import { APP_STORAGE_KEY, appRepository, createAppExport, RepositoryError } from '@/lib/repository';
import { getRouter } from '@/router';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.restoreAllMocks();
});

async function renderSettings(state = createSeedAppState()) {
  window.localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(state));

  const router = getRouter();
  router.update({ history: createMemoryHistory({ initialEntries: ['/settings'] }) });
  await router.load();
  render(<RouterProvider router={router} />, { container: document });

  return router;
}

describe('SettingsScreen', () => {
  it('edits a Journey in Settings and returns focus without changing its history', async () => {
    const state = createSeedAppState();
    await renderSettings(state);
    const edit = await screen.findByRole('button', { name: 'Edit Learn guitar' });
    // Pointer activation in WebKit does not move focus onto the button.
    fireEvent.click(edit);
    const dialog = () => within(screen.getByRole('dialog', { name: 'Edit Journey' }));
    fireEvent.change(dialog().getByLabelText('Journey name'), { target: { value: 'Scratch' } });
    fireEvent.click(dialog().getByRole('button', { name: 'Cancel' }));
    expect(document.activeElement).toBe(edit);
    fireEvent.click(edit);
    expect(dialog().getByLabelText('Journey name')).toHaveProperty('value', 'Learn guitar');
    fireEvent.change(dialog().getByLabelText('Journey name'), {
      target: { value: 'Acoustic guitar' },
    });
    fireEvent.click(dialog().getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByRole('button', { name: 'Edit Acoustic guitar' })).toBe(edit);
    expect(JSON.parse(localStorage.getItem(APP_STORAGE_KEY) ?? 'null').focusSessions).toEqual(
      state.focusSessions
    );
  });

  it('keeps appearance and motion independent of progress and lets users update a weekly goal', async () => {
    const state = createSeedAppState();
    await renderSettings(state);
    const motion = await screen.findByRole('switch', { name: 'Reduce motion' });
    fireEvent.click(motion);
    expect(motion.getAttribute('aria-checked')).toBe('true');
    expect(document.documentElement.classList.contains('reduce-motion')).toBe(true);
    fireEvent.click(screen.getAllByRole('button', { name: 'Use dark mode' })[0]);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(JSON.parse(localStorage.getItem(APP_STORAGE_KEY) ?? 'null').focusSessions).toEqual(
      state.focusSessions
    );
    fireEvent.change(screen.getByLabelText('Weekly goal in Pomodoros'), {
      target: { value: '14' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save goal' }));
    expect(await screen.findByText('Weekly goal saved.')).toBeTruthy();
    expect(
      JSON.parse(localStorage.getItem(APP_STORAGE_KEY) ?? 'null').weeklyGoal.targetPomodoros
    ).toBe(14);
    fireEvent.click(motion);
    fireEvent.click(screen.getAllByRole('button', { name: 'Use light mode' })[0]);
  });

  it('preserves saved progress and lets users retry when a weekly goal write fails', async () => {
    const state = createSeedAppState();
    await renderSettings(state);
    const goal = await screen.findByLabelText('Weekly goal in Pomodoros');
    const before = localStorage.getItem(APP_STORAGE_KEY);
    vi.spyOn(appRepository, 'setWeeklyGoal').mockReturnValueOnce({
      status: 'error',
      state: null,
      error: new RepositoryError('storage-write-failed', 'Simulated write failure'),
    });
    fireEvent.change(goal, { target: { value: '18' } });
    const save = screen.getByRole('button', { name: 'Save goal' });
    fireEvent.click(save);
    expect(await screen.findByText('Could not save your weekly goal. Try again.')).toBeTruthy();
    expect(localStorage.getItem(APP_STORAGE_KEY)).toBe(before);
    expect(goal).toHaveProperty('value', '18');
    fireEvent.click(save);
    expect(await screen.findByText('Weekly goal saved.')).toBeTruthy();
    const saved = JSON.parse(localStorage.getItem(APP_STORAGE_KEY) ?? 'null');
    expect(saved.weeklyGoal).toEqual({ ...state.weeklyGoal, targetPomodoros: 18 });
    expect(saved.focusSessions).toEqual(state.focusSessions);
  });
  it('keeps deletion disabled for a padded Journey name and cancels without changing data', async () => {
    await renderSettings();
    const before = localStorage.getItem(APP_STORAGE_KEY);
    fireEvent.click(await screen.findByRole('button', { name: 'Delete Learn guitar' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Delete “Learn guitar”?' }));
    fireEvent.change(dialog.getByRole('textbox'), { target: { value: ' Learn guitar ' } });
    const disabled = dialog.getByRole<HTMLButtonElement>('button', {
      name: 'Delete Journey',
    }).disabled;
    fireEvent.click(dialog.getByRole('button', { name: 'Cancel' }));
    expect(localStorage.getItem(APP_STORAGE_KEY)).toBe(before);
    expect(disabled).toBe(true);
  });
  it('provides accessible navigation and a summary of saved data', async () => {
    await renderSettings();

    expect(await screen.findByRole('heading', { name: 'Settings' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Settings' }).getAttribute('href')).toBe('/settings');
    const journeysNavigation = screen.getByRole('link', { name: 'Journeys' });
    expect(journeysNavigation.getAttribute('href')).toBe('/journeys');
    expect(journeysNavigation.getAttribute('aria-current')).toBeNull();
    expect(
      within(screen.getByRole('region', { name: 'Saved data' })).getByText('Journeys')
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Export saved data' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Choose backup to import' })).toBeTruthy();
  });

  it('downloads a versioned backup without changing saved data', async () => {
    const state = createSeedAppState();
    await renderSettings(state);
    const createObjectURL = vi.fn((blob: Blob) => {
      void blob;
      return 'blob:backup';
    });
    const revokeObjectURL = vi.fn();
    const originalCreateObjectURL = URL.createObjectURL;
    const originalRevokeObjectURL = URL.revokeObjectURL;
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectURL,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: revokeObjectURL,
    });
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);

    try {
      fireEvent.click(screen.getByRole('button', { name: 'Export saved data' }));

      expect(createObjectURL).toHaveBeenCalledOnce();
      const blob = createObjectURL.mock.calls[0]?.[0];
      if (!blob) throw new Error('Expected a backup Blob');
      expect(blob).toBeInstanceOf(Blob);
      const exportedData = JSON.parse(await blob.text());
      expect(exportedData).toMatchObject(createAppExport(state, exportedData.exportedAt));
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:backup');
      expect(click).toHaveBeenCalledOnce();
      expect(window.localStorage.getItem(APP_STORAGE_KEY)).toBe(JSON.stringify(state));
    } finally {
      if (originalCreateObjectURL) {
        Object.defineProperty(URL, 'createObjectURL', {
          configurable: true,
          value: originalCreateObjectURL,
        });
      } else {
        Reflect.deleteProperty(URL, 'createObjectURL');
      }
      if (originalRevokeObjectURL) {
        Object.defineProperty(URL, 'revokeObjectURL', {
          configurable: true,
          value: originalRevokeObjectURL,
        });
      } else {
        Reflect.deleteProperty(URL, 'revokeObjectURL');
      }
    }
  });

  it('reports invalid files and preserves the existing saved data', async () => {
    const state = createSeedAppState();
    await renderSettings(state);
    const input = screen.getByLabelText('Choose a Made of Minutes backup file');
    const invalidFile = new File(['{"not":"a backup"}'], 'not-a-backup.json', {
      type: 'application/json',
    });

    fireEvent.change(input, { target: { files: [invalidFile] } });

    expect((await screen.findByRole('alert')).textContent).toContain(
      'This file is not a supported Made of Minutes backup.'
    );
    expect(window.localStorage.getItem(APP_STORAGE_KEY)).toBe(JSON.stringify(state));
  });

  it('validates a selected backup and replaces saved data only after confirmation', async () => {
    const importedState = createEmptyAppState();
    const importedJourney = createSeedAppState().journeys[0];
    if (!importedJourney) throw new Error('Expected the fixture Journey');
    importedState.journeys = [{ ...importedJourney, name: 'Imported Journey' }];
    importedState.lastActiveJourneyId = importedJourney.id;

    await renderSettings();
    const input = screen.getByLabelText('Choose a Made of Minutes backup file');
    const backupFile = new File(
      [JSON.stringify(createAppExport(importedState))],
      'progress-backup.json',
      { type: 'application/json' }
    );

    fireEvent.change(input, { target: { files: [backupFile] } });

    expect(await screen.findByText(/progress-backup\.json is ready to import/)).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: 'Replace saved data' })[0]);
    const dialog = await screen.findByRole('dialog', { name: 'Replace saved data?' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Replace saved data' }));

    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem(APP_STORAGE_KEY) ?? '')).toEqual(
        reconcileMilestones(importedState)
      );
    });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByRole('status').textContent).toContain(
      'Your saved Journeys and progress were replaced.'
    );
    expect(screen.getByText('0 minutes')).toBeTruthy();
    expect(document.querySelectorAll('[data-radix-focus-guard]')).toHaveLength(0);
  });

  describe('Journey management and deletion', () => {
    it('lists persisted journeys and excludes the read-only sample journey', async () => {
      const state = createSeedAppState();
      await renderSettings(state);

      const manageSection = screen.getByRole('region', { name: 'Manage Journeys' });
      expect(manageSection).toBeTruthy();
      expect(within(manageSection).getByText('Learn guitar')).toBeTruthy();
      expect(within(manageSection).queryByText('Learn guitar (Sample)')).toBeNull();
    });

    it('cancelling deletion confirmation leaves saved data unchanged', async () => {
      const state = createSeedAppState();
      await renderSettings(state);

      await screen.findByRole('region', { name: 'Manage Journeys' });

      fireEvent.click(screen.getByRole('button', { name: 'Delete Learn guitar' }));

      const dialog = await screen.findByRole('dialog', { name: 'Delete “Learn guitar”?' });
      expect(dialog).toBeTruthy();
      expect(within(dialog).getByText(/Next steps, focus sessions/)).toBeTruthy();

      fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));

      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
      expect(JSON.parse(window.localStorage.getItem(APP_STORAGE_KEY) ?? '')).toEqual(state);
    });

    it('keeps delete button disabled until the exact journey name is typed', async () => {
      const state = createSeedAppState();
      await renderSettings(state);

      await screen.findByRole('region', { name: 'Manage Journeys' });

      fireEvent.click(screen.getByRole('button', { name: 'Delete Learn guitar' }));
      const dialog = await screen.findByRole('dialog', { name: 'Delete “Learn guitar”?' });

      const confirmButton = within(dialog).getByRole('button', { name: 'Delete Journey' });
      expect((confirmButton as HTMLButtonElement).disabled).toBe(true);

      const input = within(dialog).getByRole('textbox');
      fireEvent.change(input, { target: { value: 'Wrong name' } });
      expect((confirmButton as HTMLButtonElement).disabled).toBe(true);

      fireEvent.change(input, { target: { value: 'Learn guitar' } });
      expect((confirmButton as HTMLButtonElement).disabled).toBe(false);
    });

    it('confirming deletion of a journey removes it after typing name, updates state, and announces success', async () => {
      const state = createSeedAppState();
      const firstJourney = state.journeys[0];
      if (!firstJourney) throw new Error('Expected first journey');
      const secondJourney = {
        ...firstJourney,
        id: 'journey-spanish',
        name: 'Learn Spanish',
      };
      state.journeys.push(secondJourney);

      await renderSettings(state);

      await screen.findByRole('region', { name: 'Manage Journeys' });

      fireEvent.click(screen.getByRole('button', { name: 'Delete Learn Spanish' }));
      const dialog = await screen.findByRole('dialog', { name: 'Delete “Learn Spanish”?' });

      const input = within(dialog).getByRole('textbox');
      fireEvent.change(input, { target: { value: 'Learn Spanish' } });

      fireEvent.click(within(dialog).getByRole('button', { name: 'Delete Journey' }));

      await waitFor(() => {
        const dialogEl = screen.queryByRole('dialog');
        expect(!dialogEl || dialogEl.getAttribute('data-state') === 'closed').toBe(true);
      });
      expect((await screen.findByRole('status')).textContent).toContain(
        'Deleted “Learn Spanish” and its saved progress.'
      );

      const manageSection = screen.getByRole('region', { name: 'Manage Journeys' });
      expect(within(manageSection).queryByText('Learn Spanish')).toBeNull();
      expect(within(manageSection).getByText('Learn guitar')).toBeTruthy();

      const savedState = JSON.parse(window.localStorage.getItem(APP_STORAGE_KEY) ?? '');
      expect(savedState.journeys.map((j: { id: string }) => j.id)).toEqual([
        'journey-learn-guitar',
      ]);
    });

    it('keeps deletion recoverable when persistence fails', async () => {
      const state = createSeedAppState();
      vi.spyOn(appRepository, 'deleteJourney').mockReturnValue({
        status: 'error',
        state: null,
        error: new RepositoryError('storage-write-failed', 'Storage write failed.'),
      });

      await renderSettings(state);

      fireEvent.click(screen.getByRole('button', { name: 'Delete Learn guitar' }));
      const dialog = await screen.findByRole('dialog', { name: 'Delete “Learn guitar”?' });
      fireEvent.change(within(dialog).getByRole('textbox'), {
        target: { value: 'Learn guitar' },
      });

      fireEvent.click(within(dialog).getByRole('button', { name: 'Delete Journey' }));

      expect((await screen.findByRole('alert')).textContent).toContain(
        'Failed to delete “Learn guitar”. Try again.'
      );
      expect(screen.getByRole('dialog', { name: 'Delete “Learn guitar”?' })).toBeTruthy();
      expect(JSON.parse(window.localStorage.getItem(APP_STORAGE_KEY) ?? '')).toEqual(state);
    });

    it('deleting the last journey displays the empty state with create button and import availability', async () => {
      const state = createSeedAppState();
      await renderSettings(state);

      await screen.findByRole('region', { name: 'Manage Journeys' });

      fireEvent.click(screen.getByRole('button', { name: 'Delete Learn guitar' }));
      const dialog = await screen.findByRole('dialog', { name: 'Delete “Learn guitar”?' });

      const input = within(dialog).getByRole('textbox');
      fireEvent.change(input, { target: { value: 'Learn guitar' } });

      fireEvent.click(within(dialog).getByRole('button', { name: 'Delete Journey' }));

      await waitFor(() => {
        const dialogEl = screen.queryByRole('dialog');
        expect(!dialogEl || dialogEl.getAttribute('data-state') === 'closed').toBe(true);
      });
      expect((await screen.findByRole('status')).textContent).toContain(
        'Deleted “Learn guitar” and its saved progress.'
      );

      expect(screen.getByText('No saved Journeys on this device.')).toBeTruthy();
      expect(screen.getByRole('link', { name: 'Create a Journey' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Choose backup to import' })).toBeTruthy();
    });

    it('includes active session warning in confirmation dialog when journey has active timer', async () => {
      const state = createSeedAppState();
      state.activeTimer = {
        sessionId: state.focusSessions[0]?.id ?? 'session-1',
        status: 'running',
        remainingSeconds: 1500,
        accumulatedFocusedSeconds: 0,
        targetEndAt: '2026-08-01T10:25:00.000Z',
        pausedAt: null,
      };

      await renderSettings(state);

      await screen.findByRole('region', { name: 'Manage Journeys' });

      fireEvent.click(screen.getByRole('button', { name: 'Delete Learn guitar' }));
      const dialog = await screen.findByRole('dialog', { name: 'Delete “Learn guitar”?' });

      expect(
        within(dialog).getByText(
          /An active focus session for this Journey is currently running or paused/
        )
      ).toBeTruthy();
    });
  });
});
