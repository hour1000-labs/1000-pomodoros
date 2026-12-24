import { Link } from '@tanstack/react-router';
import { ChartNoAxesColumn, Home, Map as MapIcon, Settings2, Timer } from 'lucide-react';
import { AppearanceToggle } from '@/components/shared/appearance';
import { BrandMark } from '@/components/shared/brand-mark';
import { cn } from '@/lib/utils';

const destinations = [
  ['/home', 'Home', Home],
  ['/journeys', 'Journeys', MapIcon],
  ['/focus', 'Focus', Timer],
  ['/streaks', 'Activity', ChartNoAxesColumn],
  ['/settings', 'Settings', Settings2],
] as const;

export function AppNavigation({
  className,
  showNavigationItems = true,
}: {
  className?: string;
  showNavigationItems?: boolean;
}) {
  return (
    <header
      className={cn(
        'mx-auto flex w-full max-w-content items-center justify-between gap-2 px-gutter-mobile py-3 md:px-gutter-desktop',
        className
      )}
    >
      {showNavigationItems ? (
        <Link to="/home" aria-label="Back to Home">
          <BrandMark />
        </Link>
      ) : (
        <Link to="/">
          <BrandMark />
        </Link>
      )}
      {showNavigationItems && <DestinationDock />}
      <AppearanceToggle />
    </header>
  );
}
export function DestinationDock() {
  return (
    <nav
      aria-label="Application"
      className="header-nav:static fixed inset-x-0 bottom-0 z-40 mx-auto header-nav:max-w-none max-w-xl rounded-t-[16px] border border-ink/10 header-nav:border-none bg-card/95 header-nav:bg-transparent header-nav:p-0 px-1 pt-2 pb-[calc(.5rem+env(safe-area-inset-bottom))] header-nav:shadow-none shadow-[0_6px_28px_rgba(0,0,0,0.08)] backdrop-blur-xl header-nav:backdrop-blur-none header-nav:max-lg:flex-1 md:bottom-4 md:rounded-[18px] md:px-2"
    >
      <ul className="m-0 grid list-none grid-cols-5 p-0 lg:flex lg:gap-1">
        {destinations.map(([to, label, Icon]) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ includeSearch: false }}
              activeProps={{ 'aria-current': 'page' }}
              className="flex header-nav:min-h-11 min-h-14 flex-col items-center justify-center gap-1 rounded-[10px] font-semibold text-[11px] text-ink/70 transition-colors duration-150 hover:text-ink active:bg-ink/10 aria-[current=page]:bg-pomodoro-red/[0.08] aria-[current=page]:font-extrabold aria-[current=page]:text-[color:var(--active-destination)] header-nav:max-lg:gap-0.5 header-nav:max-lg:text-[11px] sm:text-xs lg:flex-row lg:gap-2 lg:px-3 lg:text-sm lg:hover:bg-ink/5"
            >
              <Icon aria-hidden="true" className="size-5" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
