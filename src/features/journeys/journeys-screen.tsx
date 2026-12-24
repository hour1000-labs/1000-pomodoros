import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { EmptyJourneyState } from '@/components/shared/empty-journey-state';
import { Button } from '@/components/ui/button';
import { formatFocusedDuration } from '@/lib/format-focused-duration';
import type { AppState } from '@/lib/models';
import { durationLabel } from '@/lib/remembered-duration';

import { ApplicationLayout } from './components/application-layout';
import { ApplicationStateBoundary } from './components/application-state-boundary';
import { JourneyCard } from './components/journey-card';
import { deriveJourneySummaryGroups, type JourneySummary } from './journey-summary-data';

function JourneyGrid({
  state,
  summaries,
}: {
  state: AppState;
  summaries: readonly JourneySummary[];
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {summaries.map((summary) => (
        <JourneyCard
          duration={durationLabel(state, summary.journey.id)}
          key={summary.journey.id}
          journeyId={summary.journey.id}
          name={summary.journey.name}
          focusedTime={formatFocusedDuration(summary.progress.focusedMinutes)}
          goal={formatFocusedDuration(summary.progress.targetMinutes)}
          milestoneLabel={`Next checkpoint: ${summary.currentMilestone?.name ?? 'Journey target'}`}
          milestonePercent={summary.currentMilestonePercentage}
          nextStep={summary.currentStep}
          status={summary.journey.status}
        />
      ))}
    </div>
  );
}

function JourneysContent({ state }: { state: AppState }) {
  const groups = deriveJourneySummaryGroups(state);
  const hasJourneys = groups.active.length > 0 || groups.inactive.length > 0;

  if (!hasJourneys) {
    return (
      <ApplicationLayout>
        <header className="border-ink/8 border-b pb-6">
          <h1 className="mb-0 font-extrabold text-3xl text-ink tracking-tight sm:text-4xl">
            Journeys
          </h1>
        </header>
        <div className="mt-8">
          <EmptyJourneyState />
        </div>
      </ApplicationLayout>
    );
  }

  return (
    <ApplicationLayout>
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="mb-0 font-extrabold text-3xl text-ink tracking-tight sm:text-4xl">
          Journeys
        </h1>
        <Button asChild className="max-[360px]:px-3">
          <Link to="/onboarding/journey" search={{ fresh: true }}>
            <Plus aria-hidden="true" />
            Add Journey
          </Link>
        </Button>
      </header>

      {groups.active.length > 0 ? (
        <section className="mt-6" aria-labelledby="active-journeys-heading">
          <h2
            id="active-journeys-heading"
            className="mb-6 font-extrabold text-2xl text-ink tracking-tight sm:text-3xl"
          >
            Active Journeys
          </h2>
          <JourneyGrid state={state} summaries={groups.active} />
        </section>
      ) : null}

      {groups.inactive.length > 0 ? (
        <section className="mt-14" aria-labelledby="inactive-journeys-heading">
          <h2
            id="inactive-journeys-heading"
            className="mb-6 font-extrabold text-2xl text-ink tracking-tight sm:text-3xl"
          >
            Other Journeys
          </h2>
          <JourneyGrid state={state} summaries={groups.inactive} />
        </section>
      ) : null}
    </ApplicationLayout>
  );
}

export function JourneysScreen() {
  return (
    <ApplicationStateBoundary variant="journeys">
      {(state) => <JourneysContent state={state} />}
    </ApplicationStateBoundary>
  );
}
