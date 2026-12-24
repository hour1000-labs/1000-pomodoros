import type { AppState } from './models';
import { MINIMUM_FOCUSED_MINUTES, POMODORO_MINUTES } from './progress';
export const MIN_CUSTOM_MINUTES = MINIMUM_FOCUSED_MINUTES;
export const MAX_CUSTOM_MINUTES = 240;
export const MINUTES_PER_POMODORO = POMODORO_MINUTES;

export type DurationChoice = '25' | '50' | 'custom';

export interface RememberedDuration {
  choice: DurationChoice;
  customMinutes: string;
}

function isValidRememberedDuration(minutes: number) {
  return (
    Number.isInteger(minutes) && minutes >= MIN_CUSTOM_MINUTES && minutes <= MAX_CUSTOM_MINUTES
  );
}

export function resolveRememberedDuration(state: AppState, journeyId: string): RememberedDuration {
  const latestTimerSession = [...state.focusSessions]
    .filter(
      (session) =>
        session.journeyId === journeyId &&
        session.source === 'timer' &&
        isValidRememberedDuration(session.plannedMinutes)
    )
    .sort((left, right) => right.startedAt.localeCompare(left.startedAt))[0];
  const minutes = latestTimerSession?.plannedMinutes ?? MINUTES_PER_POMODORO;

  if (minutes === 25) {
    return { choice: '25', customMinutes: '' };
  }

  if (minutes === 50) {
    return { choice: '50', customMinutes: '' };
  }

  return { choice: 'custom', customMinutes: String(minutes) };
}
export function durationLabel(state: AppState, journeyId: string) {
  const { choice, customMinutes } = resolveRememberedDuration(state, journeyId);
  return `${(choice === 'custom' ? customMinutes : choice).padStart(2, '0')}:00`;
}
