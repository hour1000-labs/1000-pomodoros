import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { Companion } from '@/components/shared/companion';

import { ImportSavedData } from '@/components/shared/import-saved-data';
import { PomodoroGrid } from '@/components/shared/pomodoro-grid';
import { PrimaryButton } from '@/components/shared/primary-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

import { PublicLayout } from './components/public-layout';

export function LandingPage() {
  const [replay, setReplay] = useState(0);
  return (
    <PublicLayout headerAction={<ImportSavedData compact confirmBeforeImport={false} />}>
      <div className="space-y-20 md:space-y-28">
        {/* Hero Section & Product Preview */}
        <section
          aria-labelledby="hero-title"
          className="grid items-center gap-4 sm:gap-6 md:grid-cols-2"
        >
          <div className="max-md:text-center">
            <h1
              id="hero-title"
              className="mb-5 max-w-[15ch] font-extrabold text-[clamp(2rem,10vw,2.5rem)] text-ink leading-[1.04] tracking-[-0.04em] max-md:mx-auto md:text-[clamp(2.5rem,5.5vw,3.75rem)]"
            >
              Great things are made of minutes.
            </h1>
            <p className="mb-8 max-w-[32rem] text-base text-ink/75 leading-relaxed max-md:mx-auto md:text-lg">
              Choose something that matters. Focus on one clear Next step for 25 minutes, then watch
              every session build toward it.
            </p>
            <div className="space-y-3">
              <div className="flex flex-col items-start gap-3 max-md:justify-center sm:flex-row sm:flex-wrap sm:items-center">
                <PrimaryButton asChild size="lg" className="w-full sm:w-auto">
                  <Link to="/onboarding/journey">Start a Journey</Link>
                </PrimaryButton>
                <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                  <Link to="/sample">Explore a sample Journey</Link>
                </Button>
              </div>
              <p className="mb-0 text-ink/65 text-sm">Free. No account required.</p>
            </div>
          </div>

          <Companion className="mx-auto w-full max-w-sm max-md:row-start-1 max-md:w-44 [@media(max-height:680px)]:w-24" />
        </section>
        <Card className="gap-0 border-0 bg-card py-0 shadow-sm">
          <CardContent className="p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="mb-1 font-bold text-pomodoro-red text-xs uppercase tracking-wider">
                  Example · Learn guitar
                </p>
                <h2 className="mb-0 font-extrabold text-2xl">
                  Your first song is made of minutes.
                </h2>
                <p className="mt-1 mb-0 text-ink/70">Practice the F chord transition</p>
              </div>
              <Button type="button" variant="outline" onClick={() => setReplay((n) => n + 1)}>
                Replay 25 hours
              </Button>
            </div>
            <div className="mt-6 flex flex-wrap justify-between gap-2 font-bold">
              <span>1 tomato · 25:00</span>
              <span>60 tomatoes · 25 hours</span>
            </div>
            <div key={replay} className={replay ? 'practice-replay' : ''}>
              <PomodoroGrid
                summarize
                focusedMinutes={1500}
                totalPomodoros={60}
                className="mt-3 [&>div]:place-items-center [&_[data-state]]:max-w-12 [&_svg]:max-h-12 [&_svg]:max-w-12"
              />
            </div>
          </CardContent>
        </Card>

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
            What are you making with your minutes?
          </h2>
          <p className="mx-auto mb-6 max-w-[34rem] text-base text-ink/70 leading-relaxed">
            Choose something that matters and give it your next 25 focused minutes.
          </p>
          <PrimaryButton asChild size="lg" className="w-full sm:w-auto">
            <Link to="/onboarding/journey">Start a Journey</Link>
          </PrimaryButton>
          <p className="mt-3 mb-0 text-ink/65 text-sm">Free. No account required.</p>
        </section>
      </div>
    </PublicLayout>
  );
}
