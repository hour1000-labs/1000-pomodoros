import { formatFocusedDuration } from '@/lib/format-focused-duration';
import { POMODORO_MINUTES } from '@/lib/progress';
import { SITE_NAME, SITE_URL } from '@/lib/site';

export const MILESTONE_CARD_WIDTH = 1_200;
export const MILESTONE_CARD_HEIGHT = 630;
const CARD_SECTION_SIZE = 100;

export interface MilestoneSharePayload {
  journeyName: string;
  milestoneName: string;
  focusedMinutes: number;
  pomodoros: number;
  earnedDate: string;
  targetBlockCount: number;
  sectionStartIndex: number;
  sectionBlockCount: number;
  summary: string;
  filename: string;
}

function formatPomodoroAmount(value: number) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(value);
}

function formatPomodoroLabel(value: number) {
  return value === 1 ? 'Pomodoro' : 'Pomodoros';
}

function formatEarnedDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function filenamePart(value: string) {
  return (
    value
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'milestone'
  );
}

export function createMilestoneSharePayload({
  journeyName,
  milestoneName,
  focusedMinutes,
  earnedAt,
  targetBlockCount,
  milestoneSectionStartIndex,
  milestoneSectionBlockCount,
}: {
  journeyName: string;
  milestoneName: string;
  focusedMinutes: number;
  earnedAt: string;
  targetBlockCount: number;
  milestoneSectionStartIndex: number;
  milestoneSectionBlockCount: number;
}): MilestoneSharePayload {
  const safeFocusedMinutes = Math.max(0, Number.isFinite(focusedMinutes) ? focusedMinutes : 0);
  const safeTargetBlockCount = Math.max(
    0,
    Math.floor(Number.isFinite(targetBlockCount) ? targetBlockCount : 0)
  );
  const safeSectionStartIndex = Math.min(
    safeTargetBlockCount,
    Math.max(
      0,
      Math.floor(Number.isFinite(milestoneSectionStartIndex) ? milestoneSectionStartIndex : 0)
    )
  );
  const safeSectionBlockCount = Math.min(
    CARD_SECTION_SIZE,
    Math.max(0, safeTargetBlockCount - safeSectionStartIndex),
    Math.max(
      0,
      Math.floor(Number.isFinite(milestoneSectionBlockCount) ? milestoneSectionBlockCount : 0)
    )
  );
  const pomodoros = safeFocusedMinutes / POMODORO_MINUTES;
  const focusedDuration = formatFocusedDuration(safeFocusedMinutes);
  const intro =
    milestoneName === `${focusedDuration} focused`
      ? `I spent ${focusedDuration} on ${journeyName}`
      : `I reached ${milestoneName} in ${journeyName} with ${focusedDuration} of focus`;
  const summary = `${intro} (${formatPomodoroAmount(pomodoros)} ${formatPomodoroLabel(pomodoros)}). ${SITE_NAME} · What are you making with your minutes? ${SITE_URL}`;

  return {
    journeyName,
    milestoneName,
    focusedMinutes: safeFocusedMinutes,
    pomodoros,
    earnedDate: formatEarnedDate(earnedAt),
    targetBlockCount: safeTargetBlockCount,
    sectionStartIndex: safeSectionStartIndex,
    sectionBlockCount: safeSectionBlockCount,
    summary,
    filename: `made-of-minutes-${filenamePart(milestoneName)}.png`,
  };
}

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const safeRadius = Math.min(radius, width / 2, height / 2);

  context.beginPath();
  context.moveTo(x + safeRadius, y);
  context.arcTo(x + width, y, x + width, y + height, safeRadius);
  context.arcTo(x + width, y + height, x, y + height, safeRadius);
  context.arcTo(x, y + height, x, y, safeRadius);
  context.arcTo(x, y, x + width, y, safeRadius);
  context.closePath();
}

function drawWrappedText(
  context: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
) {
  const words = value.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const candidate = line === '' ? word : `${line} ${word}`;

    if (line !== '' && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }

  if (line !== '') lines.push(line);

  const visibleLines = lines.slice(0, maxLines).map((lineText) => {
    let fittedLine = lineText;
    while (fittedLine.length > 1 && context.measureText(fittedLine).width > maxWidth) {
      fittedLine = fittedLine.slice(0, -1);
    }
    return fittedLine;
  });
  if (lines.length > maxLines && visibleLines.length > 0) {
    let lastLine = visibleLines[visibleLines.length - 1] ?? '';
    while (lastLine.length > 1 && context.measureText(`${lastLine}…`).width > maxWidth) {
      lastLine = lastLine.slice(0, -1);
    }
    visibleLines[visibleLines.length - 1] = `${lastLine}…`;
  }

  visibleLines.forEach((lineText, index) => {
    context.fillText(lineText, x, y + index * lineHeight);
  });
  return visibleLines.length;
}

function drawTomato(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  fraction: number,
  milestone = false
) {
  const scale = size / 28;
  const point = (value: number, offset: number) =>
    offset === 0 ? x + value * scale : y + value * scale;
  const drawBodyPath = () => {
    context.beginPath();
    context.moveTo(point(14, 0), point(7.75, 1));
    context.bezierCurveTo(
      point(8.4, 0),
      point(6.75, 1),
      point(4.5, 0),
      point(10.45, 1),
      point(4.5, 0),
      point(15.4, 1)
    );
    context.bezierCurveTo(
      point(4.5, 0),
      point(20.65, 1),
      point(8.65, 0),
      point(24, 1),
      point(14, 0),
      point(24, 1)
    );
    context.bezierCurveTo(
      point(19.35, 0),
      point(24, 1),
      point(23.5, 0),
      point(20.65, 1),
      point(23.5, 0),
      point(15.4, 1)
    );
    context.bezierCurveTo(
      point(23.5, 0),
      point(10.45, 1),
      point(19.6, 0),
      point(6.75, 1),
      point(14, 0),
      point(7.75, 1)
    );
    context.closePath();
  };

  drawBodyPath();
  context.fillStyle = '#f4e7e9';
  context.fill();

  if (fraction > 0) {
    context.save();
    drawBodyPath();
    context.clip();
    context.fillStyle = '#cf3032';
    context.fillRect(x, y, size * Math.min(1, fraction), size);
    context.restore();
  }

  context.strokeStyle = '#18181b';
  context.lineWidth = Math.max(1, size * (1.75 / 28));
  context.lineJoin = 'round';
  drawBodyPath();
  context.stroke();

  context.beginPath();
  context.moveTo(point(14, 0), point(8.5, 1));
  context.lineTo(point(10.1, 0), point(5.9, 1));
  context.lineTo(point(12.25, 0), point(9.55, 1));
  context.lineTo(point(14, 0), point(8.5, 1));
  context.lineTo(point(15.75, 0), point(9.55, 1));
  context.lineTo(point(17.9, 0), point(5.9, 1));
  context.lineTo(point(14, 0), point(8.5, 1));
  context.closePath();
  context.fillStyle = '#26833b';
  context.fill();
  context.strokeStyle = '#26833b';
  context.beginPath();
  context.moveTo(point(14, 0), point(7.25, 1));
  context.lineTo(point(14, 0), point(3.75, 1));
  context.stroke();

  if (milestone) {
    context.beginPath();
    context.moveTo(point(20.25, 0), point(23.5, 1));
    context.lineTo(point(24.5, 0), point(19.25, 1));
    context.lineTo(point(24.5, 0), point(23.5, 1));
    context.closePath();
    context.fillStyle = '#18181b';
    context.fill();
    context.strokeStyle = '#f5f5f7';
    context.lineWidth = Math.max(0.75, size / 36);
    context.stroke();
  }
}

export function drawMilestoneShareCard(canvas: HTMLCanvasElement, payload: MilestoneSharePayload) {
  canvas.width = MILESTONE_CARD_WIDTH;
  canvas.height = MILESTONE_CARD_HEIGHT;
  const context = canvas.getContext('2d');

  if (!context) throw new Error('Image preview is not supported in this browser.');

  context.clearRect(0, 0, MILESTONE_CARD_WIDTH, MILESTONE_CARD_HEIGHT);
  context.fillStyle = '#f5f5f7';
  context.fillRect(0, 0, MILESTONE_CARD_WIDTH, MILESTONE_CARD_HEIGHT);

  context.fillStyle = '#cf3032';
  context.fillRect(0, 0, MILESTONE_CARD_WIDTH, 16);

  context.fillStyle = '#18181b';
  context.font = '800 28px Manrope, Arial, sans-serif';
  context.fillText(SITE_NAME, 72, 84);

  context.fillStyle = '#cf3032';
  context.beginPath();
  context.arc(48, 74, 11, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = '#6a6764';
  context.font = '700 22px Manrope, Arial, sans-serif';
  context.fillText('MILESTONE REACHED', 72, 150);

  context.fillStyle = '#18181b';
  context.font = `800 ${payload.journeyName.length > 48 ? 38 : payload.journeyName.length > 30 ? 44 : 50}px Manrope, Arial, sans-serif`;
  const journeyLineHeight = payload.journeyName.length > 48 ? 44 : 54;
  const journeyLines = drawWrappedText(
    context,
    payload.journeyName,
    72,
    214,
    590,
    journeyLineHeight,
    2
  );

  context.fillStyle = '#cf3032';
  context.font = `800 ${payload.milestoneName.length > 48 ? 42 : payload.milestoneName.length > 30 ? 50 : 60}px Manrope, Arial, sans-serif`;
  const milestoneLineHeight = payload.milestoneName.length > 48 ? 46 : 58;
  const milestoneY = 214 + journeyLines * journeyLineHeight + 40;
  drawWrappedText(context, payload.milestoneName, 72, milestoneY, 590, milestoneLineHeight, 2);

  context.fillStyle = '#6a6764';
  context.font = '600 24px Manrope, Arial, sans-serif';
  const durationLabel = `${formatFocusedDuration(payload.focusedMinutes)} focused`;
  if (payload.milestoneName !== durationLabel) context.fillText(durationLabel, 72, 488);
  context.fillText(
    `${formatPomodoroAmount(payload.pomodoros)} ${formatPomodoroLabel(payload.pomodoros)}`,
    72,
    526
  );
  context.fillText(`Reached ${payload.earnedDate}`, 72, 564);

  const panelX = 710;
  const panelY = 40;
  const panelWidth = 418;
  const panelHeight = 560;
  roundedRect(context, panelX, panelY, panelWidth, panelHeight, 28);
  context.fillStyle = '#ffffff';
  context.fill();
  context.strokeStyle = '#ece8e5';
  context.lineWidth = 2;
  context.stroke();

  context.fillStyle = '#18181b';
  context.font = '800 25px Manrope, Arial, sans-serif';
  context.fillText('Focused progress', panelX + 34, panelY + 54);
  context.fillStyle = '#6a6764';
  context.font = '600 19px Manrope, Arial, sans-serif';
  const sectionEnd = Math.min(
    payload.targetBlockCount,
    payload.sectionStartIndex + payload.sectionBlockCount
  );
  context.fillText(
    `Pomodoros ${payload.sectionStartIndex + 1}–${sectionEnd} of ${payload.targetBlockCount}`,
    panelX + 34,
    panelY + 86
  );

  const gridStartX = panelX + 34;
  const gridStartY = panelY + 122;
  const gap = 8;
  const blockSize = 27;
  const rowCount = Math.ceil(payload.sectionBlockCount / 10);
  const gridEndY =
    rowCount === 0 ? gridStartY : gridStartY + rowCount * blockSize + (rowCount - 1) * gap;
  const completedPomodoros = Math.floor(payload.pomodoros);
  const partialFraction = payload.pomodoros - completedPomodoros;

  for (let offset = 0; offset < payload.sectionBlockCount; offset += 1) {
    const index = payload.sectionStartIndex + offset;
    const column = offset % 10;
    const row = Math.floor(offset / 10);
    const globalIndex = index;
    const fraction =
      globalIndex < completedPomodoros
        ? 1
        : globalIndex === completedPomodoros
          ? partialFraction
          : 0;
    drawTomato(
      context,
      gridStartX + column * (blockSize + gap),
      gridStartY + row * (blockSize + gap),
      blockSize,
      fraction,
      globalIndex === payload.targetBlockCount - 1
    );
  }

  context.fillStyle = '#cf3032';
  context.font = '800 19px Manrope, Arial, sans-serif';
  context.fillText('Small sessions. Visible progress.', panelX + 34, gridEndY + 31);
  context.fillStyle = '#6a6764';
  context.font = '600 18px Manrope, Arial, sans-serif';
  context.fillText('Keep going, one Pomodoro at a time.', panelX + 34, gridEndY + 60);

  return canvas;
}

export async function canvasToPngBlob(canvas: HTMLCanvasElement) {
  if (typeof canvas.toBlob === 'function') {
    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob === null) {
          reject(new Error('The milestone image could not be created.'));
        } else {
          resolve(blob);
        }
      }, 'image/png');
    });
  }

  const dataUrl = canvas.toDataURL('image/png');
  const commaIndex = dataUrl.indexOf(',');
  if (commaIndex === -1) throw new Error('The milestone image could not be created.');

  const binary = atob(dataUrl.slice(commaIndex + 1));
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new Blob([bytes], { type: 'image/png' });
}
