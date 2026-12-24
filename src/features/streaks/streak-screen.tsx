import { ChevronLeft, ChevronRight, Flame, Plus, Snowflake } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ApplicationLayout } from '@/features/journeys/components/application-layout';
import { ApplicationStateBoundary } from '@/features/journeys/components/application-state-boundary';
import { HomeRecentSessions } from '@/features/journeys/components/home-recent-sessions';
import { HomeWeeklyProgress } from '@/features/journeys/components/home-weekly-progress';
import { JourneyDetailBlockDialog } from '@/features/journeys/components/journey-detail-block-dialog';
import { deriveHomeData, deriveRecentSessions } from '@/features/journeys/home-data';
import { deriveMonthlyPomodoroActivity } from '@/features/journeys/monthly-pomodoro-activity-data';
import { useCurrentLocalDate } from '@/hooks/use-current-local-date';
import { formatFocusedDuration } from '@/lib/format-focused-duration';
import { normalizeLocalMonth } from '@/lib/local-date';
import type { AppState } from '@/lib/models';
import { getCountableFocusSessions } from '@/lib/progress';
import { deriveStreakMonth, deriveStreakSummary } from '@/lib/streaks';

import { StreakCalendar, StreakCalendarLegend } from './streak-calendar';

interface MonthSelection {
  year: number;
  monthIndex: number;
}

const monthFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
});

function getMonthNumber(month: MonthSelection) {
  return month.year * 12 + month.monthIndex;
}

function getMonthLabel(month: MonthSelection) {
  const date = new Date(0);
  date.setHours(12, 0, 0, 0);
  date.setFullYear(month.year, month.monthIndex, 1);
  return monthFormatter.format(date);
}

function getTodayMessage(todayState: ReturnType<typeof deriveStreakSummary>['todayState']) {
  if (todayState === 'practiced') return 'Today counts.';
  if (todayState === 'open') return 'Today is still open.';
  return 'A focused day starts your streak.';
}

export function StreakContent({ now, state }: { now: Date; state: AppState }) {
  const currentMonth = { year: now.getFullYear(), monthIndex: now.getMonth() };
  const currentMonthNumber = getMonthNumber(currentMonth);
  const [selectedMonth, setSelectedMonth] = useState<MonthSelection>(currentMonth);
  const [selectedId, select] = useState(state.lastActiveJourneyId);
  const addRef = useRef<HTMLButtonElement>(null);
  const [adding, setAdding] = useState(false);
  const journey = state.journeys.find((item) => item.id === selectedId) ?? state.journeys[0];
  const activity = deriveMonthlyPomodoroActivity(state, { ...selectedMonth, now });
  const entries = getCountableFocusSessions(state.focusSessions).filter((session) => {
    const date = new Date(session.endedAt ?? session.startedAt);
    return (
      date.getMonth() === selectedMonth.monthIndex && date.getFullYear() === selectedMonth.year
    );
  });
  const summary = deriveStreakSummary(
    state.focusSessions,
    state.journeys.map(({ id }) => id),
    now
  );
  const month = deriveStreakMonth(summary, selectedMonth.year, selectedMonth.monthIndex);
  const canViewNextMonth = getMonthNumber(selectedMonth) < currentMonthNumber;
  const streakUnit = summary.currentStreak === 1 ? 'day' : 'days';
  const bestUnit = summary.longestStreak === 1 ? 'day' : 'days';
  const freezeUnit = summary.freezesAvailable === 1 ? 'freeze' : 'freezes';
  const focusDayUnit = summary.qualifyingDaysUntilNextFreeze === 1 ? 'day' : 'days';

  function moveMonth(offset: -1 | 1) {
    const nextMonth = normalizeLocalMonth(selectedMonth.year, selectedMonth.monthIndex + offset);
    if (nextMonth === null || getMonthNumber(nextMonth) > currentMonthNumber) return;

    setSelectedMonth(nextMonth);
  }

  return (
    <ApplicationLayout>
      <div className="mx-auto w-full max-w-[64rem]">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <h1 className="mr-auto mb-0 font-extrabold text-3xl tracking-tight sm:text-4xl">
            Activity
          </h1>
          {journey && (
            <>
              <Button ref={addRef} onClick={() => setAdding(true)}>
                <Plus aria-hidden="true" /> Add activity
              </Button>
              {adding && (
                <JourneyDetailBlockDialog
                  journeyId={journey.id}
                  activityJourney={journey.name}
                  activityChoices={{ journeys: state.journeys, select }}
                  contributions={[]}
                  blockIndex={null}
                  onOpenChange={(open) => {
                    setAdding(open);
                    if (!open) requestAnimationFrame(() => addRef.current?.focus());
                  }}
                />
              )}
            </>
          )}
        </div>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <section
            aria-labelledby="streak-month-heading"
            className="min-w-0 overflow-hidden rounded-[20px] border border-ink/10 bg-card shadow-xs"
          >
            <header className="grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center gap-2 px-3 py-4 sm:px-5">
              <Button
                aria-label="View previous month"
                onClick={() => moveMonth(-1)}
                size="icon"
                type="button"
                variant="ghost"
              >
                <ChevronLeft aria-hidden="true" />
              </Button>
              <h2
                aria-live="polite"
                className="mb-0 text-center font-bold text-lg leading-tight tracking-[-0.025em] sm:text-2xl"
                id="streak-month-heading"
              >
                {getMonthLabel(selectedMonth)}
              </h2>
              <Button
                aria-label="View next month"
                disabled={!canViewNextMonth}
                onClick={() => moveMonth(1)}
                size="icon"
                type="button"
                variant="ghost"
              >
                <ChevronRight aria-hidden="true" />
              </Button>
            </header>

            <div className="border-ink/10 border-t">
              <section
                aria-label={`${getMonthLabel(selectedMonth)} totals`}
                className="border-ink/8 border-b"
              >
                <p className="m-0 border-ink/10 border-b bg-ink/[0.02] px-5 py-3 text-center font-semibold text-sm">
                  {formatFocusedDuration(activity.focusedMinutes)} focused ·{' '}
                  {activity.totalPomodoros.toFixed(2).replace(/\.?0+$/, '')} Pomodoros
                </p>
                <dl className="m-0 grid grid-cols-2 divide-x divide-ink/8">
                  <div className="min-w-0 px-3 py-3 sm:px-6">
                    <dt className="mt-1 font-bold text-ink/60 text-xs uppercase tracking-wider">
                      Days practiced
                    </dt>
                    <dd className="m-0 flex items-center gap-2 font-extrabold text-2xl text-ink tabular-nums sm:text-2xl">
                      <Flame
                        aria-hidden="true"
                        className="size-5 fill-pomodoro-red text-pomodoro-red"
                      />
                      {month?.practicedDays ?? 0}
                    </dd>
                  </div>
                  <div className="min-w-0 px-3 py-3 sm:px-6">
                    <dt className="mt-1 font-bold text-ink/60 text-xs uppercase tracking-wider">
                      Freezes used
                    </dt>
                    <dd className="m-0 flex items-center gap-2 font-extrabold text-2xl text-ink tabular-nums sm:text-2xl">
                      <Snowflake aria-hidden="true" className="size-5 text-ink/60" />
                      {month?.freezesUsed ?? 0}
                    </dd>
                  </div>
                </dl>
              </section>

              <div
                key={getMonthLabel(selectedMonth)}
                className="month-grid px-2 py-4 sm:px-5 sm:py-6"
              >
                <StreakCalendar
                  asOfDateKey={summary.asOfDateKey}
                  daysByDate={summary.daysByDate}
                  monthIndex={selectedMonth.monthIndex}
                  year={selectedMonth.year}
                />
              </div>
            </div>

            <div className="border-ink/10 border-t px-4 py-4">
              <StreakCalendarLegend />
            </div>
          </section>
          <div className="grid min-w-0 gap-5 sm:grid-cols-2 lg:grid-cols-1">
            <header className="rounded-[20px] border border-ink/10 bg-card p-6 shadow-xs">
              <p className="mb-4 font-bold text-ink/60 text-xs uppercase tracking-wider">
                Current streak
              </p>
              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="inline-flex size-12 shrink-0 items-center justify-center rounded-[12px] bg-pomodoro-red/10 text-pomodoro-red sm:size-14"
                >
                  <Flame className="size-6 fill-pomodoro-red stroke-[1.75] sm:size-7" />
                </span>
                <h2
                  aria-label={`Current streak: ${summary.currentStreak} ${streakUnit}`}
                  className="mb-0 flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0 tracking-tight"
                >
                  <span className="font-extrabold text-[clamp(2.5rem,10vw,3.5rem)] text-ink tabular-nums leading-none tracking-[-0.05em]">
                    {summary.currentStreak}
                  </span>
                  <span className="font-bold text-ink/70 text-xl tracking-tight">{streakUnit}</span>
                </h2>
              </div>

              <p className="mt-5 mb-0 text-ink/70 text-sm">{getTodayMessage(summary.todayState)}</p>
              <p className="mt-2 mb-0 text-ink/60 text-sm">
                Personal best: {summary.longestStreak} {bestUnit} · {summary.freezesAvailable}{' '}
                {freezeUnit} available
              </p>
              <p className="mt-5 mb-0 max-w-[55ch] border-ink/10 border-t pt-4 text-ink/70 text-sm leading-relaxed">
                Focus for at least 5 minutes in any Journey to count today.
              </p>
              <p className="mt-2 mb-0 font-bold text-sm">
                {summary.qualifyingDaysUntilNextFreeze} focus {focusDayUnit} to next freeze
              </p>
            </header>
            <HomeWeeklyProgress weekly={deriveHomeData(state, now).weekly} />
          </div>
        </div>
        <div className="mt-10">
          <HomeRecentSessions
            now={now}
            sessions={deriveRecentSessions(state, entries, entries.length)}
          />
        </div>
      </div>
    </ApplicationLayout>
  );
}

export function StreakScreen() {
  const now = useCurrentLocalDate();
  const monthKey = `${now.getFullYear()}-${now.getMonth()}`;

  return (
    <ApplicationStateBoundary variant="home">
      {(state) => <StreakContent key={monthKey} now={now} state={state} />}
    </ApplicationStateBoundary>
  );
}
