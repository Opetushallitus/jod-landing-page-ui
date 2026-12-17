import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { UIMatch, useMatches } from 'react-router';

import { Breadcrumb as DSBreadCrumb } from '@jod/design-system';

import { BreadcrumbLink } from '../BreadcrumbLink/BreadcrumbLink';

interface YksiloHandle {
  title?: (t: TFunction) => string;
  type?: string;
}

const useTypedMatches = () => useMatches() as UIMatch<unknown, YksiloHandle>[];

export const Breadcrumb = () => {
  const matches = useTypedMatches();
  const {
    t,
    i18n: { language },
  } = useTranslation();

  const items = matches
    .filter((m) => m.handle?.title || m.id === 'lng' || m.handle?.type)
    .map((match) => ({
      label: match.id === 'lng' ? t('front-page', { lng: language }) : (match.handle?.title?.(t) ?? ''),
      to: match.pathname,
    }));

  return (
    <DSBreadCrumb
      items={items}
      serviceVariant="palveluportaali"
      linkComponent={BreadcrumbLink}
      testId="breadcrumb"
      ariaLabel={t('common:breadcrumb')}
    />
  );
};
