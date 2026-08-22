import { Link } from '@tanstack/react-router';

import { ImportSavedData } from '@/components/shared/import-saved-data';
import { PomodoroGrid } from '@/components/shared/pomodoro-grid';
import { PrimaryButton } from '@/components/shared/primary-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

import { PublicLayout } from './components/public-layout';

export function LandingPage() {
  return (
    <PublicLayout
      headerAction={
        <div className="flex w-full items-center justify-between gap-2 min-[32rem]:w-auto">
          <PrimaryButton asChild size="sm">
            <Link to="/onboarding/journey">Start a Journey</Link>
          </PrimaryButton>
          <ImportSavedData compact confirmBeforeImport={false} />
        </div>
      }
    >
      <div className="space-y-20 md:space-y-28">
        {/* Hero Section & Product Preview */}
        <section
          aria-labelledby="hero-title"
          className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16"
        >
          <div className="lg:col-span-6">
            <h1
              id="hero-title"
              className="mb-5 max-w-[15ch] font-extrabold text-[clamp(2.5rem,5.5vw,3.75rem)] text-ink leading-[1.04] tracking-[-0.04em]"
            >
              Turn focused work into visible progress
            </h1>
            <p className="mb-8 max-w-[32rem] text-base text-ink/75 leading-relaxed md:text-lg">
              Choose something that matters. Focus on one clear Next step for 25 minutes, then watch
              every session build toward it.
            </p>
            <div className="space-y-3">
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                <PrimaryButton asChild size="lg" className="w-full sm:w-auto">
                  <Link to="/onboarding/journey">Start your first Journey</Link>
                </PrimaryButton>
                <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                  <Link to="/sample">Explore a sample Journey</Link>
                </Button>
              </div>
              <p className="mb-0 text-ink/65 text-sm">Free. No account required.</p>
            </div>
          </div>

          {/* Product Preview Showcase (Non-persisted) */}
          <div className="lg:col-span-6">
            <Card className="gap-0 rounded-2xl border border-ink/8 bg-card p-6 shadow-[0_1px_3px_rgba(0,0,0,0.02),0_8px_24px_rgba(0,0,0,0.04)] ring-1 ring-ink/5 sm:p-8">
              <CardContent className="space-y-6 p-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-extrabold text-ink text-xl tracking-tight sm:text-2xl">
                      Learn guitar
                    </h2>
                    <p className="mt-1 text-ink/65 text-sm">
                      Next step:{' '}
                      <span className="font-bold text-ink">Practice the F chord transition</span>
                    </p>
                  </div>
                  <div className="shrink-0 rounded-lg border border-ink/8 bg-ink/[0.02] px-3 py-1.5 text-right">
                    <p className="mb-0 font-extrabold text-ink text-lg tabular-nums">43 / 50</p>
                    <p className="mb-0 font-bold text-[11px] text-ink/65 uppercase tracking-wider">
                      pomodoros
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-6 border-ink/8 border-t pt-6 sm:flex-nowrap">
                  <div>
                    <span className="block font-black text-4xl text-ink tabular-nums tracking-[-0.05em]">
                      25:00
                    </span>
                    <span className="font-bold text-ink/65 text-xs uppercase tracking-wider">
                      Focus session
                    </span>
                  </div>

                  <div className="w-full flex-1 sm:w-auto">
                    <PomodoroGrid focusedMinutes={43 * 25} totalPomodoros={50} latestIndex={42} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 3-Step Core Loop Explanation */}
        <section aria-labelledby="how-it-works-title">
          <div className="mb-10 text-center md:mb-14">
            <h2
              id="how-it-works-title"
              className="mb-3 font-extrabold text-3xl text-ink tracking-[-0.03em] sm:text-4xl"
            >
              How it works
            </h2>
            <p className="mx-auto max-w-[32rem] text-base text-ink/70">
              One thing. 25 minutes. Visible progress.
            </p>
          </div>

          <ol className="grid gap-6 md:grid-cols-3 md:gap-8">
            <li className="group space-y-3.5 rounded-2xl border border-ink/8 bg-card p-6 shadow-sm transition-all duration-200 hover:border-ink/16 hover:shadow-md sm:p-8">
              <span
                aria-hidden="true"
                className="inline-block rounded-md bg-ink/[0.04] px-2.5 py-1 font-black text-ink/70 text-xs tracking-wider"
              >
                01
              </span>
              <h3 className="font-extrabold text-ink text-lg tracking-tight">Choose a Journey</h3>
              <p className="text-ink/70 text-sm leading-relaxed">
                Name something you want to build, learn, or achieve. Then choose one concrete Next
                step.
              </p>
            </li>

            <li className="group space-y-3.5 rounded-2xl border border-ink/8 bg-card p-6 shadow-sm transition-all duration-200 hover:border-ink/16 hover:shadow-md sm:p-8">
              <span
                aria-hidden="true"
                className="inline-block rounded-md bg-ink/[0.04] px-2.5 py-1 font-black text-ink/70 text-xs tracking-wider"
              >
                02
              </span>
              <h3 className="font-extrabold text-ink text-lg tracking-tight">
                Focus for 25 minutes
              </h3>
              <p className="text-ink/70 text-sm leading-relaxed">
                Start the timer with your Next step in view and work on that one thing.
              </p>
            </li>

            <li className="group space-y-3.5 rounded-2xl border border-ink/8 bg-card p-6 shadow-sm transition-all duration-200 hover:border-ink/16 hover:shadow-md sm:p-8">
              <span
                aria-hidden="true"
                className="inline-block rounded-md bg-ink/[0.04] px-2.5 py-1 font-black text-ink/70 text-xs tracking-wider"
              >
                03
              </span>
              <h3 className="font-extrabold text-ink text-lg tracking-tight">
                See the work add up
              </h3>
              <p className="text-ink/70 text-sm leading-relaxed">
                Every focused minute fills the next tomato. A full 25-minute session completes one,
                creating a visible record of your effort.
              </p>
            </li>
          </ol>
        </section>

        <section
          aria-labelledby="final-cta-title"
          className="rounded-2xl border border-ink/8 bg-card px-6 py-10 text-center shadow-sm sm:px-10 sm:py-12"
        >
          <h2
            id="final-cta-title"
            className="mx-auto mb-3 max-w-[24ch] font-extrabold text-3xl text-ink tracking-[-0.03em] sm:text-4xl"
          >
            Your progress starts with one Journey
          </h2>
          <p className="mx-auto mb-6 max-w-[34rem] text-base text-ink/70 leading-relaxed">
            Choose something that matters and give it your next 25 focused minutes.
          </p>
          <PrimaryButton asChild size="lg" className="w-full sm:w-auto">
            <Link to="/onboarding/journey">Start your first Journey</Link>
          </PrimaryButton>
          <p className="mt-3 mb-0 text-ink/65 text-sm">Free. No account required.</p>
        </section>
      </div>
    </PublicLayout>
  );
}
