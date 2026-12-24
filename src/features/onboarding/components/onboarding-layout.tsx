import type { ReactNode } from 'react';
import { AppearanceToggle } from '@/components/shared/appearance';
import { BrandMark } from '@/components/shared/brand-mark';
import { Companion } from '@/components/shared/companion';
import { cn } from '@/lib/utils';

export function OnboardingLayout({
  children,
  className,
  headerAction,
}: Readonly<{
  children: ReactNode;
  className?: string;
  headerAction?: ReactNode;
}>) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <header className="sticky top-0 z-30 border-ink/8 border-b bg-paper/90 backdrop-blur-md [@media(max-height:520px)]:static">
        <div className="mx-auto flex w-full max-w-content flex-wrap items-center justify-between gap-1 px-gutter-mobile py-3 sm:gap-3 md:px-gutter-desktop">
          <BrandMark className="max-[360px]:gap-1.5 max-[360px]:text-[15px]" />
          <div className="flex items-center gap-1 sm:gap-2">
            {headerAction}
            <AppearanceToggle />
          </div>
        </div>
      </header>
      <main
        className={cn(
          'mx-auto flex min-h-0 w-full max-w-content flex-1 items-start px-gutter-mobile py-5 md:items-center md:px-gutter-desktop md:py-8',
          className
        )}
      >
        <div className="mx-auto w-full">
          <Companion className="mx-auto w-24 sm:w-32 [@media(max-height:680px)]:hidden" />
          {children}
        </div>
      </main>
    </div>
  );
}
