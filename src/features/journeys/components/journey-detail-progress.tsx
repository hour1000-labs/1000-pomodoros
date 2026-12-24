import { ChevronDown } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { MilestoneProgress } from '@/components/shared/milestone-progress';
import { PomodoroBlock } from '@/components/shared/pomodoro-block';
import { PomodoroGrid } from '@/components/shared/pomodoro-grid';
import { Button } from '@/components/ui/button';
import type { AppState, Milestone } from '@/lib/models';

import {
  type JourneyBlockContributionView,
  JourneyDetailBlockDialog,
} from './journey-detail-block-dialog';
import { MonthlyPomodoroActivity } from './monthly-pomodoro-activity';

const FULL_VIEW_BATCH_SIZE = 3;
const SECTION_SIZE = 100;
export const JOURNEY_DETAIL_VIEW_STORAGE_KEY = '1000-pomodoros:journey-detail-view:v1';

type JourneyDetailView = 'progress' | 'activity';

function readPersistedJourneyView(journeyId: string, readOnly: boolean): JourneyDetailView {
  if (readOnly || typeof window === 'undefined') return 'progress';

  try {
    const stored = window.localStorage.getItem(JOURNEY_DETAIL_VIEW_STORAGE_KEY);
    if (stored === null) return 'progress';

    const views = JSON.parse(stored) as Record<string, unknown>;
    return views[journeyId] === 'activity' ? 'activity' : 'progress';
  } catch {
    return 'progress';
  }
}

function persistJourneyView(journeyId: string, view: JourneyDetailView, readOnly: boolean) {
  if (readOnly || typeof window === 'undefined') return;

  try {
    const stored = window.localStorage.getItem(JOURNEY_DETAIL_VIEW_STORAGE_KEY);
    const views = stored === null ? {} : (JSON.parse(stored) as Record<string, unknown>);
    const nextViews =
      views !== null && typeof views === 'object' && !Array.isArray(views) ? views : {};
    nextViews[journeyId] = view;
    window.localStorage.setItem(JOURNEY_DETAIL_VIEW_STORAGE_KEY, JSON.stringify(nextViews));
  } catch {
    // A view preference is optional; storage failures should not block the Journey view.
  }
}

function formatPomodoroCount(value: number) {
  return value.toLocaleString(undefined, { maximumFractionDigits: 1 });
}

function SectionGrid({
  startIndex,
  count,
  focusedMinutes,
  totalBlocks,
  latestIndex,
  milestoneIndexes,
  getBlockContributions,
  readOnly,
  onSelect,
  selectedIndex,
}: {
  startIndex: number;
  count: number;
  focusedMinutes: number;
  totalBlocks: number;
  latestIndex: number | null;
  milestoneIndexes: readonly number[];
  getBlockContributions: (index: number) => readonly JourneyBlockContributionView[];
  readOnly: boolean;
  onSelect: (index: number) => void;
  selectedIndex: number | null;
}) {
  const selectableIndexes = useMemo(() => {
    const indexes = Array.from({ length: count }, (_, offset) => startIndex + offset);

    return readOnly ? indexes.filter((index) => getBlockContributions(index).length > 0) : indexes;
  }, [count, getBlockContributions, readOnly, startIndex]);

  return (
    <PomodoroGrid
      focusedMinutes={focusedMinutes}
      totalPomodoros={totalBlocks}
      startIndex={startIndex}
      renderLimit={count}
      latestIndex={latestIndex ?? undefined}
      milestoneIndexes={[...milestoneIndexes]}
      selectableIndexes={selectableIndexes}
      onSelect={onSelect}
      selectionDialogId="journey-block-detail-dialog"
      selectedIndex={selectedIndex}
    />
  );
}

function GridLegend() {
  const items = [
    {
      label: 'Complete',
      pomodoro: <PomodoroBlock state="complete" label="Complete Pomodoro example" />,
    },
    {
      label: 'Partial',
      pomodoro: <PomodoroBlock state="partial" fraction={0.5} label="Partial Pomodoro example" />,
    },
    {
      label: 'Future',
      pomodoro: <PomodoroBlock state="future" label="Future Pomodoro example" />,
    },
    {
      label: 'Latest',
      pomodoro: <PomodoroBlock state="complete" latest label="Latest Pomodoro example" />,
    },
    {
      label: 'Milestone',
      pomodoro: <PomodoroBlock state="future" milestone label="Milestone Pomodoro example" />,
    },
  ];

  return (
    <ul
      className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0"
      aria-label="Pomodoro grid legend"
    >
      {items.map(({ label, pomodoro }) => (
        <li key={label} className="flex items-center gap-2">
          <span className="size-4 shrink-0" aria-hidden="true">
            {pomodoro}
          </span>
          <span className="text-ink/65 text-xs">{label}</span>
        </li>
      ))}
    </ul>
  );
}

export function JourneyDetailProgress({
  state,
  now,
  journeyId,
  focusedMinutes,
  totalPomodoros,
  targetBlocks,
  totalBlocks,
  totalSections,
  currentSectionIndex,
  currentSectionStart,
  currentSectionCount,
  currentMilestone,
  nextMilestone,
  nextMilestonePercentage,
  remainingPomodoros,
  latestIndex,
  milestoneIndexes,
  getBlockContributions,
  readOnly = false,
}: {
  state: AppState;
  now: Date;
  journeyId: string;
  focusedMinutes: number;
  totalPomodoros: number;
  targetBlocks: number;
  totalBlocks: number;
  totalSections: number;
  currentSectionIndex: number;
  currentSectionStart: number;
  currentSectionCount: number;
  currentMilestone: Milestone | null;
  nextMilestone: Milestone | null;
  nextMilestonePercentage: number;
  remainingPomodoros: number;
  latestIndex: number | null;
  milestoneIndexes: readonly number[];
  getBlockContributions: (index: number) => readonly JourneyBlockContributionView[];
  readOnly?: boolean;
}) {
  const [view, setView] = useState<JourneyDetailView>(() =>
    readPersistedJourneyView(journeyId, readOnly)
  );
  const afterGrid = useRef<HTMLElement>(null);
  const [fullView, setFullView] = useState(false);
  const [visibleSectionCount, setVisibleSectionCount] = useState(() =>
    Math.min(FULL_VIEW_BATCH_SIZE, totalSections)
  );
  const [selectedBlockIndex, setSelectedBlockIndex] = useState<number | null>(null);
  const visibleSections = Math.min(visibleSectionCount, totalSections);
  const visibleSectionIndexes = useMemo(() => {
    const sectionIndexes = Array.from({ length: visibleSections }, (_, index) => index);

    if (currentSectionIndex >= visibleSections && currentSectionIndex < totalSections) {
      sectionIndexes.push(currentSectionIndex);
    }

    return sectionIndexes;
  }, [currentSectionIndex, totalSections, visibleSections]);
  const selectedContributions =
    selectedBlockIndex === null ? [] : getBlockContributions(selectedBlockIndex);
  const currentSectionEnd = currentSectionStart + currentSectionCount;
  const activeMilestoneTarget = currentMilestone?.targetFocusedMinutes ?? null;

  useEffect(() => {
    setView(readPersistedJourneyView(journeyId, readOnly));
  }, [journeyId, readOnly]);

  function changeView(showFull: boolean) {
    setFullView(showFull);
    if (showFull) setVisibleSectionCount(Math.min(FULL_VIEW_BATCH_SIZE, totalSections));
  }

  function selectView(nextView: JourneyDetailView) {
    setView(nextView);
    persistJourneyView(journeyId, nextView, readOnly);
  }

  return (
    <section aria-labelledby="journey-progress-heading">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 id="journey-progress-heading" className="mb-0 font-bold text-3xl tracking-[-0.035em]">
          {formatPomodoroCount(totalPomodoros)} Pomodoros
        </h2>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          {view === 'progress' ? (
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              aria-pressed={fullView}
              onClick={() => changeView(!fullView)}
            >
              {fullView ? 'View current section' : 'View full Journey'}
            </Button>
          ) : null}
          <fieldset className="grid w-full grid-cols-2 gap-1 rounded-lg border border-ink/5 bg-ink/[0.04] p-1 sm:w-auto">
            <legend className="sr-only">Journey progress view</legend>
            <Button
              type="button"
              size="sm"
              variant={view === 'progress' ? 'secondary' : 'ghost'}
              aria-pressed={view === 'progress'}
              onClick={() => selectView('progress')}
            >
              Journey progress
            </Button>
            <Button
              type="button"
              size="sm"
              variant={view === 'activity' ? 'secondary' : 'ghost'}
              aria-pressed={view === 'activity'}
              onClick={() => selectView('activity')}
            >
              Monthly activity
            </Button>
          </fieldset>
        </div>
      </div>

      {view === 'activity' ? (
        <MonthlyPomodoroActivity
          initialVisibleDays={7}
          state={state}
          now={now}
          journeyId={journeyId}
          headingLevel={3}
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-ink/8 bg-card shadow-[0_1px_3px_rgba(0,0,0,0.02),0_6px_20px_rgba(0,0,0,0.02)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-ink/8 border-b px-5 py-3.5 sm:px-6">
              <p className="mb-0 text-ink/65 text-sm">
                {fullView
                  ? `${visibleSectionIndexes.length} of ${totalSections} sections`
                  : `Section ${currentSectionIndex + 1} · Pomodoros ${currentSectionStart + 1}–${currentSectionEnd}`}
              </p>
              <p className="mb-0 font-bold text-sm tabular-nums">
                {formatPomodoroCount(totalPomodoros)} / {targetBlocks.toLocaleString()}
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              className="sr-only focus:not-sr-only focus:m-2"
              onClick={() => afterGrid.current?.focus()}
            >
              Skip Pomodoro grid
            </Button>
            {fullView ? (
              <div className="grid gap-8 p-4 sm:p-6">
                {visibleSectionIndexes.map((sectionIndex) => {
                  const startIndex = sectionIndex * SECTION_SIZE;
                  const count = Math.min(SECTION_SIZE, totalBlocks - startIndex);

                  return (
                    <section
                      key={startIndex}
                      aria-labelledby={`journey-section-${sectionIndex + 1}`}
                    >
                      <div className="mb-3 flex items-baseline justify-between gap-3">
                        <h3
                          id={`journey-section-${sectionIndex + 1}`}
                          className="mb-0 font-bold text-lg"
                        >
                          Section {sectionIndex + 1}
                        </h3>
                        <span className="text-ink/65 text-xs tabular-nums">
                          {startIndex + 1}–{startIndex + count}
                        </span>
                      </div>
                      <SectionGrid
                        startIndex={startIndex}
                        count={count}
                        focusedMinutes={focusedMinutes}
                        totalBlocks={totalBlocks}
                        latestIndex={latestIndex}
                        milestoneIndexes={milestoneIndexes}
                        getBlockContributions={getBlockContributions}
                        readOnly={readOnly}
                        onSelect={setSelectedBlockIndex}
                        selectedIndex={selectedBlockIndex}
                      />
                    </section>
                  );
                })}

                {visibleSections < totalSections ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() =>
                      setVisibleSectionCount((count) =>
                        Math.min(totalSections, count + FULL_VIEW_BATCH_SIZE)
                      )
                    }
                  >
                    <ChevronDown aria-hidden="true" />
                    Show {Math.min(FULL_VIEW_BATCH_SIZE, totalSections - visibleSections)} more
                    sections
                  </Button>
                ) : null}
              </div>
            ) : (
              <div className="p-4 sm:p-6">
                <SectionGrid
                  startIndex={currentSectionStart}
                  count={currentSectionCount}
                  focusedMinutes={focusedMinutes}
                  totalBlocks={totalBlocks}
                  latestIndex={latestIndex}
                  milestoneIndexes={milestoneIndexes}
                  getBlockContributions={getBlockContributions}
                  readOnly={readOnly}
                  onSelect={setSelectedBlockIndex}
                  selectedIndex={selectedBlockIndex}
                />
                {totalPomodoros === 0 ? (
                  <p className="mt-4 mb-0 text-ink/60 text-sm">
                    Finish a Focus session to add your first Pomodoro.
                  </p>
                ) : null}
              </div>
            )}

            <section
              ref={afterGrid}
              tabIndex={-1}
              aria-label="Checkpoint progress"
              className="grid gap-5 border-ink/8 border-t px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:px-6"
            >
              <MilestoneProgress
                value={nextMilestonePercentage}
                label={
                  currentMilestone ? `Next checkpoint: ${currentMilestone.name}` : 'Journey target'
                }
                detail={`${Math.round(nextMilestonePercentage)}% · ${remainingPomodoros} pomodoros remaining`}
              />
              {nextMilestone ? (
                <p className="mb-0 text-ink/65 text-sm sm:text-right">
                  Next after this: <span className="font-bold text-ink">{nextMilestone.name}</span>
                </p>
              ) : activeMilestoneTarget !== null ? (
                <p className="mb-0 text-ink/65 text-sm sm:text-right">Final Journey milestone</p>
              ) : null}
            </section>
          </div>

          <div className="mt-5">
            <GridLegend />
          </div>

          <JourneyDetailBlockDialog
            journeyId={journeyId}
            blockIndex={selectedBlockIndex}
            contributions={selectedContributions}
            readOnly={readOnly}
            onOpenChange={(open) => {
              if (!open) setSelectedBlockIndex(null);
            }}
          />
        </>
      )}
    </section>
  );
}
