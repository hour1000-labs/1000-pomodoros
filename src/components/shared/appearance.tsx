import { Moon, Sun } from 'lucide-react';
import { useEffect, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';

const key = 'made-of-minutes:appearance:v1';
type Preferences = { dark?: boolean; quiet?: boolean };
let preferences: Preferences | undefined;
const subscribers = new Set<() => void>();
function read() {
  if (!preferences) {
    try {
      const data = JSON.parse(localStorage.getItem(key) ?? '{}');
      preferences = {
        dark: typeof data.dark === 'boolean' ? data.dark : undefined,
        quiet: data.quiet === true,
      };
    } catch {
      preferences = {};
    }
  }
  return preferences;
}
function media() {
  return window.matchMedia?.('(prefers-color-scheme: dark)');
}
function subscribe(listener: () => void) {
  subscribers.add(listener);
  const query = media();
  query?.addEventListener?.('change', listener);
  return () => {
    subscribers.delete(listener);
    query?.removeEventListener?.('change', listener);
  };
}
function update(changes: Preferences) {
  preferences = { ...read(), ...changes };
  try {
    localStorage.setItem(key, JSON.stringify(preferences));
  } catch {
    /* Keep the current tab usable without storage. */
  }
  for (const notify of subscribers) notify();
}
function server() {
  return false;
}
function useDark() {
  return useSyncExternalStore(subscribe, () => read().dark ?? media()?.matches ?? false, server);
}
function useQuiet() {
  return useSyncExternalStore(subscribe, () => read().quiet ?? false, server);
}

export function AppearanceSync() {
  const dark = useDark(),
    quiet = useQuiet();
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.classList.toggle('reduce-motion', quiet);
  }, [dark, quiet]);
  return null;
}
export function AppearanceToggle() {
  const dark = useDark();
  const Icon = dark ? Sun : Moon;
  return (
    <Button
      type="button"
      aria-label={dark ? 'Use light mode' : 'Use dark mode'}
      size="icon"
      variant="outline"
      className="group shadow-xs"
      onClick={() => update({ dark: !dark })}
    >
      <Icon
        className="size-[18px] motion-safe:transition-transform motion-safe:group-hover:rotate-12"
        aria-hidden="true"
      />
    </Button>
  );
}
export function MotionToggle() {
  const quiet = useQuiet();
  return (
    <Button
      type="button"
      role="switch"
      aria-checked={quiet}
      aria-label="Reduce motion"
      onClick={() => update({ quiet: !quiet })}
      size="sm"
      variant={quiet ? 'default' : 'outline'}
      className="min-w-16"
    >
      {quiet ? 'On' : 'Off'}
    </Button>
  );
}
