import React, { startTransition, StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { HydratedRouter } from 'react-router/dom';
import { Metric } from 'web-vitals';

import i18n, { getLanguageFromPath, loadRemoteTranslations } from './i18n/config';

// The server rendered the Tolgee texts of the path's language, so the client needs them before it hydrates.
const lng = getLanguageFromPath(window.location.pathname);
await i18n.changeLanguage(lng);
await loadRemoteTranslations([lng]);

startTransition(() => {
  const root = hydrateRoot(
    document,
    <StrictMode>
      <HydratedRouter />
    </StrictMode>,
  );

  if (import.meta.env.DEV) {
    void import('web-vitals').then((vitals) => {
      const warnOnlyNegativeMetrics = (metric: Metric) => {
        if (metric.rating !== 'good') {
          console.warn(`Metric ${metric.name} is not good`, metric);
        }
      };
      vitals.onCLS(warnOnlyNegativeMetrics);
      vitals.onINP(warnOnlyNegativeMetrics);
      vitals.onFCP(warnOnlyNegativeMetrics);
      vitals.onLCP(warnOnlyNegativeMetrics);
      vitals.onTTFB(warnOnlyNegativeMetrics);
    });
    void import('@axe-core/react').then((axe) => {
      void axe.default(React, root, 1000);
    });
  }
});
