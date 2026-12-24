import { createRootRoute, HeadContent, Scripts, useRouterState } from '@tanstack/react-router';
import { useEffect } from 'react';

import { AppearanceSync } from '@/components/shared/appearance';
import { TooltipProvider } from '@/components/ui/tooltip';
import { DEFAULT_DOCUMENT_TITLE } from '@/lib/focus-timer';
import { getPublicAssetPath, SITE_DESCRIPTION, SITE_NAME } from '@/lib/site';

import appCss from '../styles.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        name: 'theme-color',
        content: '#cf3032',
      },
      {
        name: 'description',
        content: SITE_DESCRIPTION,
      },
      {
        name: 'application-name',
        content: SITE_NAME,
      },
      {
        name: 'robots',
        content: 'noindex, follow',
      },
      { title: SITE_NAME },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '64x64',
        href: getPublicAssetPath('favicon.png'),
      },
      {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        href: getPublicAssetPath('apple-touch-icon.png'),
      },
      {
        rel: 'manifest',
        href: getPublicAssetPath('manifest.json'),
      },
    ],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <TooltipProvider>
          <AppearanceSync />
          <DocumentTitleManager />
          {children}
        </TooltipProvider>
        <Scripts />
      </body>
    </html>
  );
}

function DocumentTitleManager() {
  const pathname = useRouterState({ select: (routerState) => routerState.location.pathname });

  useEffect(() => {
    if (pathname !== '/focus') document.title = DEFAULT_DOCUMENT_TITLE;
  }, [pathname]);

  return null;
}
