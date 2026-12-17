import type { LoaderFunctionArgs } from 'react-router';
import * as build from 'virtual:react-router/server-build';

import { defaultLang, supportedLanguageCodes } from '@/i18n/config';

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

const toUrls = (versions: Record<string, string>) => {
  const links = [...supportedLanguageCodes, 'x-default']
    .map(
      (hreflang) =>
        `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeXml(versions[hreflang === 'x-default' ? defaultLang : hreflang])}"/>`,
    )
    .join('');
  return supportedLanguageCodes.map((lng) => `<url><loc>${escapeXml(versions[lng])}</loc>${links}</url>`);
};

export const loader = ({ request }: LoaderFunctionArgs) => {
  const site = process.env.SITE_URL ?? new URL(request.url).origin;
  const pages: Record<string, Record<string, string>> = {
    home: Object.fromEntries(supportedLanguageCodes.map((lng) => [lng, `${site}/${lng}`])),
  };
  for (const route of Object.values(build.routes)) {
    if (route?.id.includes('|')) {
      const [key, lng] = route.id.split('|');
      pages[key] = { ...pages[key], [lng]: `${site}/${lng}${getPath(route)}` };
    }
  }

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${Object.values(pages).flatMap(toUrls).join('\n')}\n</urlset>\n`,
    {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=60, stale-if-error=86400',
      },
    },
  );
};
