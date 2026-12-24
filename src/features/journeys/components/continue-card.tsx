import { Link } from '@tanstack/react-router';
import { Companion } from '@/components/shared/companion';
import { PomodoroBlock } from '@/components/shared/pomodoro-block';
import { PrimaryButton } from '@/components/shared/primary-button';
import { Card, CardContent } from '@/components/ui/card';
import { formatFocusedDuration } from '@/lib/format-focused-duration';
import type { NextStep } from '@/lib/models';
import { type JourneyProgress, POMODORO_MINUTES } from '@/lib/progress';

export function ContinueCard({
  duration,
  progress,
  checkpoint,
  hasCompletedActivity,
  journeyId,
  journeyName,
  nextStep,
}: {
  duration: string;
  progress: JourneyProgress;
  checkpoint?: number;
  hasCompletedActivity: boolean;
  journeyId: string;
  journeyName: string;
  nextStep: NextStep | null;
}) {
  const end = checkpoint ?? progress.targetMinutes;
  const stripEnd = Math.min(
    Math.ceil(progress.targetMinutes / POMODORO_MINUTES),
    Math.floor(progress.fullPomodoros / 10) * 10 + 10
  );
  const start = Math.floor(progress.fullPomodoros / 10) * 10;
  const remaining = Math.max(0, end - progress.focusedMinutes);
  return (
    <>
      <Card className="rounded-2xl border border-ink/8 bg-card py-0 shadow-[0_1px_3px_rgba(0,0,0,0.02),0_8px_24px_rgba(0,0,0,0.03)] ring-1 ring-ink/5">
        <CardContent className="grid gap-4 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_35%] md:items-center lg:p-10">
          <Companion className="mx-auto w-32 md:order-last md:w-full [@media(max-height:520px)]:hidden max-md:[@media(max-height:680px)]:w-20" />
          <div className="min-w-0">
            <p className="mb-2.5 font-bold text-pomodoro-red text-sm uppercase tracking-wider [overflow-wrap:anywhere]">
              {journeyName}
            </p>
            <p className="mb-3 text-ink/60 text-sm">
              {hasCompletedActivity
                ? 'Continue where you left off.'
                : 'Your first Pomodoro starts here.'}
            </p>
            <h1
              id="home-continue-heading"
              className="mb-0 max-w-[22ch] font-extrabold text-[clamp(1.875rem,8vw,2.25rem)] leading-[1.04] tracking-[-0.04em] [overflow-wrap:anywhere] md:text-[clamp(2.25rem,6.5vw,3.5rem)]"
            >
              {nextStep?.title ?? 'Choose the next thing you can work on'}
            </h1>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 md:justify-start">
              {nextStep ? (
                <PrimaryButton
                  asChild
                  className="w-full scroll-mb-[calc(5rem+env(safe-area-inset-bottom))] md:w-auto md:scroll-mb-0"
                >
                  <Link
                    to="/focus"
                    search={{ journeyId, nextStepId: nextStep.id }}
                    aria-label={`Start ${duration} for ${nextStep.title} in ${journeyName}`}
                  >
                    Start {duration}
                  </Link>
                </PrimaryButton>
              ) : (
                <PrimaryButton
                  asChild
                  className="w-full scroll-mb-[calc(5rem+env(safe-area-inset-bottom))] md:w-auto md:scroll-mb-0"
                >
                  <Link
                    to="/journeys/$journeyId"
                    params={{ journeyId }}
                    aria-label={`Add a Next step to ${journeyName}`}
                  >
                    Add a Next step
                  </Link>
                </PrimaryButton>
              )}
              {nextStep && (
                <Link
                  className="inline-flex min-h-11 items-center p-2 font-bold text-sm"
                  to="/journeys/$journeyId"
                  params={{ journeyId }}
                >
                  Next steps
                </Link>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      <Link
        to="/journeys/$journeyId"
        params={{ journeyId }}
        className="mt-5 block rounded-2xl border border-ink/10 bg-card p-6 shadow-xs transition-colors hover:border-ink/25"
      >
        <span className="flex flex-wrap items-center justify-between gap-2 [&>strong]:text-balance">
          <strong>
            {formatFocusedDuration(progress.focusedMinutes)} focused · {progress.fullPomodoros} full{' '}
            {progress.fullPomodoros === 1 ? 'tomato' : 'tomatoes'}
          </strong>
          <span className="text-sm">
            {remaining
              ? formatFocusedDuration(remaining) +
                ' to ' +
                (checkpoint ? 'next checkpoint' : 'Journey goal')
              : 'Journey goal reached'}
          </span>
        </span>
        {remaining > 0 && (
          <>
            <span className="mt-4 block text-center font-bold text-ink/65 text-xs tabular-nums">
              Pomodoros {start + 1}–{stripEnd}
            </span>
            <span
              aria-hidden="true"
              className="mx-auto mt-4 grid max-w-xl grid-cols-5 justify-items-center gap-2 sm:grid-cols-10"
            >
              {Array.from({ length: stripEnd - start }, (_, offset) => {
                const index = start + offset;
                const fraction = Math.min(
                  1,
                  Math.max(0, progress.focusedMinutes / POMODORO_MINUTES - index)
                );
                return (
                  <PomodoroBlock
                    key={index}
                    state={fraction === 1 ? 'complete' : fraction ? 'partial' : 'future'}
                    fraction={fraction}
                    label={String(index + 1)}
                    className="max-w-11 [&_svg]:max-h-11 [&_svg]:max-w-11"
                  />
                );
              })}
            </span>
          </>
        )}
      </Link>
    </>
  );
}
