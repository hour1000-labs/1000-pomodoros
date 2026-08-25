// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createMilestoneSharePayload } from './milestone-share';
import { MilestoneShareDialog } from './milestone-share-dialog';

const payload = createMilestoneSharePayload({
  journeyName: 'Ship my side project',
  milestoneName: 'First Pomodoro',
  focusedMinutes: 25,
  earnedAt: '2026-08-23T19:00:00.000Z',
  targetBlockCount: 1,
  milestoneSectionStartIndex: 0,
  milestoneSectionBlockCount: 1,
});

function createCanvasContext() {
  return {
    arc: vi.fn(),
    arcTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    beginPath: vi.fn(),
    clearRect: vi.fn(),
    clip: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
    lineTo: vi.fn(),
    measureText: vi.fn((value: string) => ({ width: value.length * 10 })),
    moveTo: vi.fn(),
    restore: vi.fn(),
    save: vi.fn(),
    stroke: vi.fn(),
  } as unknown as CanvasRenderingContext2D;
}

let canvasContext: ReturnType<typeof createCanvasContext>;

function setNavigatorProperty(name: string, value: unknown) {
  Object.defineProperty(navigator, name, {
    configurable: true,
    value,
  });
}

beforeEach(() => {
  window.localStorage.clear();
  canvasContext = createCanvasContext();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(canvasContext);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback) => {
    callback(new Blob(['png'], { type: 'image/png' }));
  });
  setNavigatorProperty('share', undefined);
  setNavigatorProperty('canShare', undefined);
  setNavigatorProperty('clipboard', { writeText: vi.fn() });
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:milestone');
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.restoreAllMocks();
});

function snapshotShareBoundary() {
  const beforeUrl = window.location.href;
  const beforeState = JSON.stringify({ journeys: ['one'], milestones: ['earned'] });
  window.localStorage.setItem('share-test-state', beforeState);

  return { beforeUrl, beforeState };
}

function expectShareBoundaryUnchanged({
  beforeUrl,
  beforeState,
}: ReturnType<typeof snapshotShareBoundary>) {
  expect(window.location.href).toBe(beforeUrl);
  expect(window.localStorage.getItem('share-test-state')).toBe(beforeState);
}

describe('MilestoneShareDialog', () => {
  it('paints the preview after the dialog portal mounts its canvas', async () => {
    render(<MilestoneShareDialog payload={payload} open onOpenChange={vi.fn()} />);

    await waitFor(() => {
      expect(canvasContext.fillText).toHaveBeenCalledWith('MILESTONE REACHED', 72, 150);
    });
  });

  it('shares the PNG and summary when native file sharing is available', async () => {
    const boundary = snapshotShareBoundary();
    const share = vi.fn().mockResolvedValue(undefined);
    const canShare = vi.fn().mockReturnValue(true);
    setNavigatorProperty('share', share);
    setNavigatorProperty('canShare', canShare);

    render(<MilestoneShareDialog payload={payload} open onOpenChange={vi.fn()} />);

    fireEvent.click(await screen.findByRole('button', { name: 'Share image' }));

    await waitFor(() => expect(share).toHaveBeenCalledOnce());
    expect(share).toHaveBeenCalledWith(
      expect.objectContaining({
        text: payload.summary,
        files: [expect.any(File)],
      })
    );
    expect(canShare).toHaveBeenCalled();
    expectShareBoundaryUnchanged(boundary);
  });

  it('shares only the summary when native file sharing is unavailable', async () => {
    const boundary = snapshotShareBoundary();
    const share = vi.fn().mockResolvedValue(undefined);
    setNavigatorProperty('share', share);
    setNavigatorProperty('canShare', vi.fn().mockReturnValue(false));

    render(<MilestoneShareDialog payload={payload} open onOpenChange={vi.fn()} />);

    fireEvent.click(await screen.findByRole('button', { name: 'Share summary' }));

    await waitFor(() => expect(share).toHaveBeenCalledOnce());
    expect(share).toHaveBeenCalledWith(expect.objectContaining({ text: payload.summary }));
    expect(share.mock.calls[0]?.[0]).not.toHaveProperty('files');
    expectShareBoundaryUnchanged(boundary);
  });

  it('ignores duplicate share activation while the share request is pending', async () => {
    let resolveShare: (() => void) | undefined;
    const share = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveShare = resolve;
        })
    );
    setNavigatorProperty('share', share);
    setNavigatorProperty('canShare', vi.fn().mockReturnValue(false));

    render(<MilestoneShareDialog payload={payload} open onOpenChange={vi.fn()} />);

    const button = await screen.findByRole('button', { name: 'Share summary' });
    fireEvent.click(button);
    fireEvent.click(button);

    expect(share).toHaveBeenCalledOnce();
    resolveShare?.();
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Ready to share.'));
  });

  it('copies the summary and keeps download available without native sharing', async () => {
    const boundary = snapshotShareBoundary();
    const writeText = vi.fn().mockResolvedValue(undefined);
    setNavigatorProperty('clipboard', { writeText });

    render(<MilestoneShareDialog payload={payload} open onOpenChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Copy summary' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Download image' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Copy summary' }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith(payload.summary));
    expect(screen.getByRole('status').textContent).toBe('Summary copied.');
    expectShareBoundaryUnchanged(boundary);
  });

  it('treats share-sheet cancellation as quiet and downloads the same PNG', async () => {
    const boundary = snapshotShareBoundary();
    const share = vi
      .fn()
      .mockRejectedValue(Object.assign(new Error('Dismissed'), { name: 'AbortError' }));
    setNavigatorProperty('share', share);
    setNavigatorProperty('canShare', vi.fn().mockReturnValue(false));

    render(<MilestoneShareDialog payload={payload} open onOpenChange={vi.fn()} />);

    fireEvent.click(await screen.findByRole('button', { name: 'Share summary' }));
    await waitFor(() => expect(share).toHaveBeenCalledOnce());
    expect(screen.queryByRole('status')).toBeNull();
    expectShareBoundaryUnchanged(boundary);

    fireEvent.click(screen.getByRole('button', { name: 'Download image' }));
    await waitFor(() => expect(URL.createObjectURL).toHaveBeenCalledOnce());
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:milestone');
    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledOnce();
    expectShareBoundaryUnchanged(boundary);
  });

  it('keeps the dialog open and reports recoverable share and image failures', async () => {
    const boundary = snapshotShareBoundary();
    const share = vi.fn().mockRejectedValue(new Error('Sharing is unavailable.'));
    setNavigatorProperty('share', share);
    setNavigatorProperty('canShare', vi.fn().mockReturnValue(false));

    render(<MilestoneShareDialog payload={payload} open onOpenChange={vi.fn()} />);

    fireEvent.click(await screen.findByRole('button', { name: 'Share summary' }));
    expect((await screen.findByRole('status')).textContent).toBe('Sharing is unavailable.');
    expect(screen.getByRole('dialog', { name: 'Share milestone' })).toBeTruthy();
    expectShareBoundaryUnchanged(boundary);

    share.mockResolvedValueOnce(undefined);
    fireEvent.click(screen.getByRole('button', { name: 'Share summary' }));
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Ready to share.'));
    expectShareBoundaryUnchanged(boundary);

    vi.mocked(HTMLCanvasElement.prototype.toBlob).mockImplementationOnce((callback) => {
      callback(null);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Download image' }));
    expect((await screen.findByRole('status')).textContent).toBe(
      'The milestone image could not be created.'
    );
    expect(screen.getByRole('dialog', { name: 'Share milestone' })).toBeTruthy();
    expectShareBoundaryUnchanged(boundary);
  });

  it('reports clipboard failures without closing the dialog', async () => {
    const boundary = snapshotShareBoundary();
    setNavigatorProperty('clipboard', {
      writeText: vi.fn().mockRejectedValue(new Error('Copy is unavailable.')),
    });

    render(<MilestoneShareDialog payload={payload} open onOpenChange={vi.fn()} />);

    fireEvent.click(await screen.findByRole('button', { name: 'Copy summary' }));

    expect((await screen.findByRole('status')).textContent).toBe('Copy is unavailable.');
    expect(screen.getByRole('dialog', { name: 'Share milestone' })).toBeTruthy();
    expectShareBoundaryUnchanged(boundary);
  });

  it('keeps saved state and the route unchanged while previewing and downloading', async () => {
    const onOpenChange = vi.fn();
    const beforeUrl = window.location.href;
    const beforeState = JSON.stringify({ journeys: ['one'], milestones: ['earned'] });
    window.localStorage.setItem('share-test-state', beforeState);

    render(<MilestoneShareDialog payload={payload} open onOpenChange={onOpenChange} />);

    await screen.findByRole('img', {
      name: 'Preview of First Pomodoro milestone card for Ship my side project',
    });
    fireEvent.click(screen.getByRole('button', { name: 'Download image' }));

    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Image downloaded.'));
    expect(window.location.href).toBe(beforeUrl);
    expect(window.localStorage.getItem('share-test-state')).toBe(beforeState);
    expect(onOpenChange).not.toHaveBeenCalled();
    window.localStorage.removeItem('share-test-state');
  });

  it('closes with Escape and restores focus to the trigger', async () => {
    function Harness() {
      const [open, setOpen] = useState(false);
      const triggerRef = useRef<HTMLButtonElement>(null);

      return (
        <>
          <button ref={triggerRef} type="button" onClick={() => setOpen(true)}>
            Open milestone share
          </button>
          <MilestoneShareDialog
            payload={payload}
            open={open}
            onOpenChange={setOpen}
            returnFocusRef={triggerRef}
          />
        </>
      );
    }

    render(<Harness />);
    const trigger = screen.getByRole('button', { name: 'Open milestone share' });
    fireEvent.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: 'Share milestone' });
    fireEvent.keyDown(dialog, { key: 'Escape', code: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(document.activeElement).toBe(trigger);
    });
  });
});
