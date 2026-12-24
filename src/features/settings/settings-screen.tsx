import { Link } from '@tanstack/react-router';
import { Download, Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import type React from 'react';
import { useRef, useState } from 'react';
import { AppearanceToggle, MotionToggle } from '@/components/shared/appearance';

import { ImportSavedData } from '@/components/shared/import-saved-data';
import { ScreenHeader } from '@/components/shared/screen-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ApplicationLayout } from '@/features/journeys/components/application-layout';
import { ApplicationStateBoundary } from '@/features/journeys/components/application-state-boundary';
import { JourneyDetailEditNameDialog } from '@/features/journeys/components/journey-detail-edit-name-dialog';
import { formatFocusedDuration } from '@/lib/format-focused-duration';
import type { AppState, Journey } from '@/lib/models';
import { getFocusedMinutes } from '@/lib/progress';
import { appRepository, createAppExport } from '@/lib/repository';

type SettingsFeedback = {
  kind: 'error' | 'success';
  message: string;
};

function getPluralizedLabel(count: number, singular: string, plural = `${singular}s`) {
  return count === 1 ? singular : plural;
}

function createBackupFileName() {
  return `made-of-minutes-backup-${new Date().toISOString().slice(0, 10)}.json`;
}

function journeyHasActiveWork(state: AppState, journeyId: string) {
  if (!state.activeTimer) return false;
  const activeSession = state.focusSessions.find(
    (session) => session.id === state.activeTimer?.sessionId
  );
  return activeSession?.journeyId === journeyId;
}

function DeleteJourneyDialog({
  journey,
  hasActiveWork,
  errorMessage,
  trigger,
  onOpen,
  onConfirm,
}: {
  journey: Journey;
  hasActiveWork: boolean;
  errorMessage: string | null;
  trigger: React.ReactNode;
  onOpen: () => void;
  onConfirm: () => void;
}) {
  const [confirmInput, setConfirmInput] = useState('');
  const isMatch = confirmInput === journey.name;

  return (
    <Dialog
      onOpenChange={(open) => {
        if (open) {
          setConfirmInput('');
          onOpen();
        }
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “{journey.name}”?</DialogTitle>
          <DialogDescription>This action is permanent and cannot be undone.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="rounded-md border border-pomodoro-red/30 bg-pomodoro-red/10 p-3 text-ink text-sm">
            <p className="mb-0">
              This removes all Next steps, focus sessions, milestones and progress for this Journey.
              {hasActiveWork
                ? ' An active focus session for this Journey is currently running or paused and will also be ended.'
                : ''}
            </p>
          </div>

          <div>
            <label
              htmlFor={`confirm-delete-${journey.id}`}
              className="block text-ink text-sm leading-snug"
            >
              To confirm, type{' '}
              <strong className="select-all font-bold text-pomodoro-red">“{journey.name}”</strong>{' '}
              below:
            </label>
            <Input
              id={`confirm-delete-${journey.id}`}
              value={confirmInput}
              onChange={(e) => setConfirmInput(e.target.value)}
              placeholder={journey.name}
              className="mt-2"
              autoComplete="off"
            />
          </div>
        </div>

        {errorMessage ? (
          <p
            className="mb-0 font-bold text-pomodoro-red text-sm"
            role="alert"
            aria-live="assertive"
          >
            {errorMessage}
          </p>
        ) : null}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button variant="destructive" disabled={!isMatch} onClick={onConfirm}>
            Delete Journey
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EditJourneyButton({ journey }: { journey: Journey }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        ref={trigger}
        aria-label={`Edit ${journey.name}`}
        onClick={() => setOpen(true)}
      >
        <Pencil aria-hidden="true" /> Edit Journey
      </Button>
      <JourneyDetailEditNameDialog
        kind="journey"
        value={journey.name}
        reason={journey.reason}
        open={open}
        onOpenChange={setOpen}
        getReturnFocus={() => trigger.current}
        onSave={(name, reason) => appRepository.renameJourney(journey.id, name, reason)}
      />
    </>
  );
}

function SettingsContent({ state }: { state: AppState }) {
  const [goalMessage, setGoalMessage] = useState('');
  const [feedback, setFeedback] = useState<SettingsFeedback | null>(null);
  const [deletionFeedback, setDeletionFeedback] = useState<SettingsFeedback | null>(null);

  const focusedMinutes = getFocusedMinutes(state.focusSessions);

  function handleExport() {
    try {
      const backup = createAppExport(state);
      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = createBackupFileName();
      link.click();
      URL.revokeObjectURL(url);
      setFeedback({
        kind: 'success',
        message: `Downloaded a backup of ${state.journeys.length} ${getPluralizedLabel(state.journeys.length, 'Journey')}.`,
      });
    } catch {
      setFeedback({
        kind: 'error',
        message: 'The backup could not be downloaded. Try again.',
      });
    }
  }

  function handleDeleteJourney(journey: Journey) {
    const result = appRepository.deleteJourney(journey.id);

    if (result.status === 'saved') {
      setDeletionFeedback({
        kind: 'success',
        message: `Deleted “${journey.name}” and its saved progress.`,
      });
    } else {
      setDeletionFeedback({
        kind: 'error',
        message: `Failed to delete “${journey.name}”. Try again.`,
      });
    }
  }

  return (
    <ApplicationLayout className="max-w-[52rem]">
      <ScreenHeader
        className="[&_h1]:font-extrabold"
        title="Settings"
        description="Manage saved Journeys or move your progress between devices with a local backup."
      />

      <div className="mt-6 grid gap-5">
        <section
          className="grid gap-5 rounded-2xl border border-ink/10 bg-card p-5 shadow-xs sm:p-6"
          aria-label="Preferences"
        >
          <div className="flex items-center justify-between font-bold">
            Appearance
            <AppearanceToggle />
          </div>
          <div className="flex items-center justify-between font-bold">
            Reduce motion
            <MotionToggle />
          </div>
          <form
            className="grid gap-3 border-ink/10 border-t pt-5"
            onSubmit={(event) => {
              event.preventDefault();
              const input = new FormData(event.currentTarget).get('weekly');
              const result = appRepository.setWeeklyGoal(
                input
                  ? {
                      ...(state.weeklyGoal ?? {
                        id: crypto.randomUUID(),
                        createdAt: new Date().toISOString(),
                        journeyId: null,
                        weekStartsOn: 1,
                      }),
                      targetPomodoros: Number(input),
                    }
                  : null
              );
              setGoalMessage(
                result.status === 'saved'
                  ? 'Weekly goal saved.'
                  : 'Could not save your weekly goal. Try again.'
              );
            }}
          >
            <label className="font-bold" htmlFor="weekly">
              Weekly goal in Pomodoros
            </label>
            <p className="mb-0 text-ink/70 text-sm">
              {state.journeys.find((item) => item.id === state.weeklyGoal?.journeyId)?.name ??
                'All Journeys'}{' '}
              · Leave blank to turn off.
            </p>
            <div className="flex gap-2">
              <Input
                key={state.weeklyGoal?.targetPomodoros ?? 'off'}
                id="weekly"
                name="weekly"
                placeholder="Off"
                type="number"
                min={1}
                max={403}
                defaultValue={state.weeklyGoal?.targetPomodoros}
                onChange={() => setGoalMessage('')}
              />
              <Button type="submit">Save goal</Button>
            </div>
            {goalMessage && <span role="status">{goalMessage}</span>}
          </form>
        </section>
        <section aria-labelledby="saved-data-heading">
          <Card className="gap-0 rounded-2xl border border-ink/10 bg-card py-0 shadow-xs ring-0">
            <CardHeader className="border-ink/8 border-b p-5 sm:p-6">
              <CardTitle
                id="saved-data-heading"
                className="font-extrabold text-ink text-xl tracking-tight"
              >
                Saved data
              </CardTitle>
              <CardDescription className="text-ink/65 text-sm">
                Your backup includes Journeys, Next steps, sessions, milestones, goals, and other
                saved progress from this device.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              <dl className="mb-6 grid gap-3 sm:grid-cols-3 max-sm:[&>div]:flex max-sm:[&>div]:items-baseline max-sm:[&>div]:justify-between max-sm:[&>div]:gap-3 max-sm:[&_dd]:text-right max-sm:[&_dd]:text-base max-sm:[&_dt]:shrink-0">
                <div>
                  <dt className="mb-1 font-bold text-ink/60 text-xs uppercase tracking-wider">
                    Journeys
                  </dt>
                  <dd className="mb-0 font-extrabold text-2xl text-ink tabular-nums">
                    {state.journeys.length}
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 font-bold text-ink/60 text-xs uppercase tracking-wider">
                    Focused time
                  </dt>
                  <dd className="mb-0 font-extrabold text-ink text-lg tabular-nums">
                    {formatFocusedDuration(focusedMinutes)}
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 font-bold text-ink/60 text-xs uppercase tracking-wider">
                    Sessions
                  </dt>
                  <dd className="mb-0 font-extrabold text-2xl text-ink tabular-nums">
                    {state.focusSessions.length}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <Button type="button" onClick={handleExport} className="w-full sm:w-auto">
                  <Download aria-hidden="true" />
                  Export saved data
                </Button>
                <ImportSavedData />
              </div>

              {feedback ? (
                <p
                  className={`mt-5 mb-0 font-bold text-sm ${feedback.kind === 'error' ? 'text-pomodoro-red' : 'text-ink/70'}`}
                  role={feedback.kind === 'error' ? 'alert' : 'status'}
                  aria-live="polite"
                >
                  {feedback.message}
                </p>
              ) : null}

              <div className="mt-5 flex gap-3 rounded-xl border border-ink/8 bg-ink/[0.02] p-4 text-ink/70 text-sm leading-relaxed">
                <ShieldCheck
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-pomodoro-red"
                />
                <p className="mb-0">
                  Backups stay on your device until you choose where to save or share the downloaded
                  file. Keep one somewhere safe if this progress matters to you.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        <section aria-labelledby="manage-journeys-heading">
          <Card className="gap-0 rounded-2xl border border-ink/10 bg-card py-0 shadow-xs ring-0">
            <CardHeader className="border-ink/8 border-b p-5 sm:p-6">
              <CardTitle
                id="manage-journeys-heading"
                className="font-extrabold text-ink text-xl tracking-tight"
              >
                Manage Journeys
              </CardTitle>
              <CardDescription className="text-ink/65 text-sm">
                Review or remove saved Journeys from this device.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              {state.journeys.length === 0 ? (
                <div className="text-ink/70 text-sm">
                  <p className="mb-4">No saved Journeys on this device.</p>
                  <Button variant="outline" asChild>
                    <Link to="/onboarding/journey" search={{ fresh: true }}>
                      <Plus aria-hidden="true" />
                      Create a Journey
                    </Link>
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-ink/8 rounded-xl border border-ink/8 bg-card">
                  {state.journeys.map((journey) => {
                    const journeyMinutes = getFocusedMinutes(state.focusSessions, journey.id);
                    const journeySessionsCount = state.focusSessions.filter(
                      (session) => session.journeyId === journey.id
                    ).length;
                    const hasActiveWork = journeyHasActiveWork(state, journey.id);

                    return (
                      <li
                        key={journey.id}
                        className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:[&>div:first-child]:mr-auto"
                      >
                        <div>
                          <p className="mb-1 font-bold text-base text-ink">{journey.name}</p>
                          <p className="mb-0 text-ink/60 text-sm">
                            {formatFocusedDuration(journeyMinutes)} · {journeySessionsCount}{' '}
                            {getPluralizedLabel(journeySessionsCount, 'session')}
                          </p>
                        </div>
                        <EditJourneyButton journey={journey} />
                        <DeleteJourneyDialog
                          journey={journey}
                          hasActiveWork={hasActiveWork}
                          errorMessage={
                            deletionFeedback?.kind === 'error' ? deletionFeedback.message : null
                          }
                          onOpen={() => setDeletionFeedback(null)}
                          onConfirm={() => handleDeleteJourney(journey)}
                          trigger={
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full border-pomodoro-red/30 text-pomodoro-red hover:border-pomodoro-red/60 hover:bg-pomodoro-red/10 sm:w-auto"
                              aria-label={`Delete ${journey.name}`}
                            >
                              <Trash2 aria-hidden="true" />
                              Delete Journey
                            </Button>
                          }
                        />
                      </li>
                    );
                  })}
                </ul>
              )}

              {deletionFeedback?.kind === 'success' ? (
                <p
                  className="mt-5 mb-0 font-bold text-ink/70 text-sm"
                  role="status"
                  aria-live="polite"
                >
                  {deletionFeedback.message}
                </p>
              ) : null}
            </CardContent>
          </Card>
        </section>
      </div>
    </ApplicationLayout>
  );
}

export function SettingsScreen() {
  return (
    <ApplicationStateBoundary variant="settings">
      {(state) => <SettingsContent state={state} />}
    </ApplicationStateBoundary>
  );
}
