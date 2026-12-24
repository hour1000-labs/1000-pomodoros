import { describe, expect, it, vi } from 'vitest';

import {
  createMilestoneSharePayload,
  drawMilestoneShareCard,
  MILESTONE_CARD_HEIGHT,
  MILESTONE_CARD_WIDTH,
} from './milestone-share';

describe('milestone sharing', () => {
  it.each([
    [60, '25 hours'],
    [1000, '416 hours 40 minutes'],
  ] as const)('keeps the earned value and final section for %i tomatoes', (count, time) => {
    const start = Math.max(0, count - 100);
    const payload = createMilestoneSharePayload({
      journeyName: 'Learn guitar',
      milestoneName: `${time} focused`,
      focusedMinutes: count * 25,
      earnedAt: '2026-08-02T09:25:00.000Z',
      targetBlockCount: count,
      milestoneSectionStartIndex: start,
      milestoneSectionBlockCount: count - start,
    });
    expect(payload.pomodoros).toBe(count);
    expect(payload.summary).toContain(time);
    expect(payload.sectionStartIndex + payload.sectionBlockCount).toBe(count);
    expect(payload.sectionBlockCount).toBeLessThanOrEqual(100);
  });
  it('mentions the earned duration only once in an automatic checkpoint caption', () => {
    const payload = createMilestoneSharePayload({
      journeyName: 'Learn guitar',
      milestoneName: '12 hours 30 minutes focused',
      focusedMinutes: 750,
      earnedAt: '2026-08-02T09:25:00.000Z',
      targetBlockCount: 30,
      milestoneSectionStartIndex: 0,
      milestoneSectionBlockCount: 30,
    });
    expect(payload.summary).toContain('Learn guitar');
    expect(payload.summary).toContain('30 Pomodoros');
    expect(payload.summary.match(/12 hours 30 minutes/g)).toHaveLength(1);
  });
  it('builds a public summary from only the earned milestone fields', () => {
    const payload = createMilestoneSharePayload({
      journeyName: 'Learn guitar',
      milestoneName: 'First Pomodoro',
      focusedMinutes: 25,
      earnedAt: '2026-08-02T09:25:00.000Z',
      targetBlockCount: 1,
      milestoneSectionStartIndex: 0,
      milestoneSectionBlockCount: 1,
    });

    expect(payload.summary).toContain('First Pomodoro');
    expect(payload.summary).toContain('Learn guitar');
    expect(payload.summary).toContain('1000-pomodoros/');
    expect(payload.summary).toContain('Made of Minutes · What are you making with your minutes?');
    expect(payload.summary).not.toContain('reason');
    expect(payload.summary).not.toContain('/milestones/');
    expect(payload.filename).toBe('made-of-minutes-first-pomodoro.png');
  });

  it('renders a deterministic full-resolution card with bounded progress', () => {
    const context = {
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
    const canvas = {
      getContext: vi.fn(() => context),
      height: 0,
      width: 0,
    } as unknown as HTMLCanvasElement;

    const payload = createMilestoneSharePayload({
      journeyName: 'A long Journey name that still needs to remain legible',
      milestoneName: '100 hours focused',
      focusedMinutes: 6_000,
      earnedAt: '2026-08-02T09:25:00.000Z',
      targetBlockCount: 240,
      milestoneSectionStartIndex: 200,
      milestoneSectionBlockCount: 100,
    });

    drawMilestoneShareCard(canvas, payload);

    expect(canvas.width).toBe(MILESTONE_CARD_WIDTH);
    expect(canvas.height).toBe(MILESTONE_CARD_HEIGHT);
    expect(payload.sectionBlockCount).toBe(40);
    expect(context.fillText).toHaveBeenCalledWith('MILESTONE REACHED', 72, 150);
    expect(context.fillText).toHaveBeenCalledWith('Pomodoros 201–240 of 240', 744, 126);
    expect(context.fillText).toHaveBeenCalledWith('Small sessions. Visible progress.', 744, 325);
    expect(context.fillText).toHaveBeenCalledWith('Keep going, one Pomodoro at a time.', 744, 354);
  });

  it('keeps the footer below a full 100-tomato progress section', () => {
    const context = {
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
    const canvas = {
      getContext: vi.fn(() => context),
      height: 0,
      width: 0,
    } as unknown as HTMLCanvasElement;

    drawMilestoneShareCard(
      canvas,
      createMilestoneSharePayload({
        journeyName: 'A long Journey',
        milestoneName: '125 hours focused',
        focusedMinutes: 7_500,
        earnedAt: '2026-08-02T09:25:00.000Z',
        targetBlockCount: 300,
        milestoneSectionStartIndex: 200,
        milestoneSectionBlockCount: 100,
      })
    );

    expect(context.fillText).toHaveBeenCalledWith('Small sessions. Visible progress.', 744, 535);
    expect(context.fillText).toHaveBeenCalledWith('Keep going, one Pomodoro at a time.', 744, 564);
  });

  it('uses the tomato silhouette and left-to-right partial fill for the card progress', () => {
    const context = {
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
    const canvas = {
      getContext: vi.fn(() => context),
      height: 0,
      width: 0,
    } as unknown as HTMLCanvasElement;

    drawMilestoneShareCard(
      canvas,
      createMilestoneSharePayload({
        journeyName: 'Learn guitar',
        milestoneName: '1 hour focused',
        focusedMinutes: 37.5,
        earnedAt: '2026-08-02T09:25:00.000Z',
        targetBlockCount: 2,
        milestoneSectionStartIndex: 0,
        milestoneSectionBlockCount: 2,
      })
    );

    expect(context.bezierCurveTo).toHaveBeenCalled();
    expect(context.fillRect).toHaveBeenCalledWith(779, 162, 13.5, 27);
  });
});
