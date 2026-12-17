import { index, route, type RouteConfig, type RouteConfigEntry } from '@react-router/dev/routes';

import i18n, { supportedLanguageCodes } from './i18n/config';

// The id `{translation-key}|{lng}` is parsed by `useLocalizedRoutes` to localize the path in another language.
const localized = (key: string, lng: string, path: string, file: string, children?: RouteConfigEntry[]) =>
  route(path, file, { id: `${key}|${lng}` }, children);

const localizedRoutes = supportedLanguageCodes.flatMap((lng) => {
  const slug = {
    aboutService: i18n.t('common:slugs.about-service', { lng }),
    aboutGuidance: i18n.t('slugs.about-guidance', { lng }),
    aboutIndividuals: i18n.t('slugs.about-individuals', { lng }),
    aboutInformationService: i18n.t('slugs.about-information-service', { lng }),
    privacyAndCookies: i18n.t('common:slugs.privacy-and-cookies', { lng }),
    dataSources: i18n.t('common:slugs.data-sources', { lng }),
    aiUsage: i18n.t('common:slugs.ai-usage', { lng }),
    accessibility: i18n.t('common:slugs.accessibility', { lng }),
  };

  return [
    localized(
      '{common:slugs.about-service}',
      lng,
      slug.aboutService,
      'routes/BasicInformation/AboutServiceLayout.tsx',
      [
        index('routes/BasicInformation/AboutService.tsx', { id: `about-service-index-${lng}` }),
        localized('{slugs.about-guidance}', lng, slug.aboutGuidance, 'routes/BasicInformation/AboutGuidance.tsx'),
        localized(
          '{slugs.about-individuals}',
          lng,
          slug.aboutIndividuals,
          'routes/BasicInformation/AboutIndividuals.tsx',
        ),
        localized(
          '{slugs.about-information-service}',
          lng,
          slug.aboutInformationService,
          'routes/BasicInformation/AboutInformationService.tsx',
        ),
      ],
    ),
    localized(
      '{common:slugs.privacy-and-cookies}',
      lng,
      slug.privacyAndCookies,
      'routes/BasicInformation/PrivacyAndCookies.tsx',
    ),
    localized('{common:slugs.data-sources}', lng, slug.dataSources, 'routes/BasicInformation/DataSources.tsx'),
    localized('{common:slugs.ai-usage}', lng, slug.aiUsage, 'routes/BasicInformation/AiUsage.tsx'),
    localized('{common:slugs.accessibility}', lng, slug.accessibility, 'routes/BasicInformation/Accessibility.tsx'),
  ];
});

export default [
  route('sitemap.xml', 'routes/sitemap.ts', { id: 'sitemap' }),
  route('/', 'routes/Root/redirect.ts', { id: 'redirect-to-language' }),
  route('/:lng', 'routes/Root/Root.tsx', { id: 'lng' }, [
    index('routes/Home/Home.tsx'),
    ...localizedRoutes,
    route('*', 'routes/Root/NoMatch.tsx'),
  ]),
] satisfies RouteConfig;
