import * as build from 'virtual:react-router/server-build';

import { supportedLanguageCodes } from '@/i18n/config';

const SITE = 'https://osaamispolku.fi';

const escapeXml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

type BuildRoute = (typeof build.routes)[string];

// The ids of the localized routes are `{translation-key}|{lng}`, and their paths nest under their parents.
const getPath = (route: NonNullable<BuildRoute>): string => {
  const parent = route.parentId ? build.routes[route.parentId] : undefined;
  return parent && parent.id !== 'lng' ? `${getPath(parent)}/${route.path}` : `/${route.path}`;
};

export const loader = () => {
  const localizedPages = Object.values(build.routes).filter((route) => route?.id.includes('|'));
  const urls = supportedLanguageCodes.flatMap((lng) => [
    `${SITE}/${lng}`,
    ...localizedPages
      .filter((route) => route!.id.endsWith(`|${lng}`))
      .map((route) => `${SITE}/${lng}${getPath(route!)}`),
  ]);

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `<url><loc>${escapeXml(url)}</loc></url>`).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
