import { expect, test } from './fixtures';

const homeHeadings = {
  fi: 'Osaamispolku - löydä oma suuntasi',
  sv: 'Kompetensstigen – hitta din riktning',
  en: 'Competency Path - find your own direction',
};

// Written out, because the routes in src/routes.ts cannot be imported outside the build.
const pagePaths = [
  '/en/about-accessibility',
  '/en/about-service',
  '/en/about-service/osaamispolku-ohjaajille',
  '/en/about-service/osaamispolku-yksiloille',
  '/en/about-service/tietopalvelu',
  '/en/about-the-use-of-ai',
  '/en/data-sources',
  '/en',
  '/en/privacy-notice-and-cookies',
  '/fi/datalahteet',
  '/fi',
  '/fi/tietoa-palvelusta',
  '/fi/tietoa-palvelusta/osaamispolku-ohjaajille',
  '/fi/tietoa-palvelusta/osaamispolku-yksiloille',
  '/fi/tietoa-palvelusta/tietopalvelu',
  '/fi/tietoa-saavutettavuudesta',
  '/fi/tietoa-tekoalyn-kaytosta',
  '/fi/tietosuojaseloste-ja-evasteet',
  '/sv/datakallor',
  '/sv/dataskyddsbeskrivning-och-cookies',
  '/sv',
  '/sv/information-om-anvandningen-av-artificiell-intelligens',
  '/sv/information-om-tillganglighet',
  '/sv/information-om-tjansten',
  '/sv/information-om-tjansten/informationstjansten',
  '/sv/information-om-tjansten/kompetensstig-for-vagledare',
  '/sv/information-om-tjansten/kompetensstigen-for-individer',
];

const expectSharedCache = (headers: Record<string, string>) => {
  expect(headers['cache-control']).toContain('public');
  expect(headers['cache-control']).toContain('s-maxage');
};

const mainHeading = (html: string) => /<main[^>]*id="jod-main"[^>]*>[\s\S]*?<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1];

for (const path of pagePaths) {
  test(`${path} is server-rendered with its content`, async ({ request }) => {
    const response = await request.get(path);
    const html = await response.text();
    const lang = path.split('/')[1];

    expectSharedCache(response.headers());
    expect(html).toContain(`<html lang="${lang}"`);
    expect(/<title>[^<]+<\/title>/.test(html)).toBe(true);
    const heading = mainHeading(html);
    expect(heading, 'h1 inside main#jod-main').toBeTruthy();
    if (path === `/${lang}`) {
      expect(heading).toContain(homeHeadings[lang as keyof typeof homeHeadings]);
    }
    expect(/<main[^>]*id="jod-main"[^>]*>[\s\S]*?<p[\s>]/.test(html), 'a paragraph inside main').toBe(true);
  });
}

test('the sitemap lists exactly the pages with their language versions', async ({ request, baseURL }) => {
  const response = await request.get('/sitemap.xml');
  const xml = await response.text();

  expectSharedCache(response.headers());
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  expect(urls.sort()).toEqual(pagePaths.map((path) => `${baseURL}${path}`).sort());
  expect(xml).toContain(
    `<url><loc>${baseURL}/sv/information-om-tjansten</loc>` +
      `<xhtml:link rel="alternate" hreflang="fi" href="${baseURL}/fi/tietoa-palvelusta"/>` +
      `<xhtml:link rel="alternate" hreflang="sv" href="${baseURL}/sv/information-om-tjansten"/>` +
      `<xhtml:link rel="alternate" hreflang="en" href="${baseURL}/en/about-service"/>` +
      `<xhtml:link rel="alternate" hreflang="x-default" href="${baseURL}/fi/tietoa-palvelusta"/>` +
      '</url>',
  );
});

const unescapeHtml = (text: string) =>
  text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');

test('the aside is in the server HTML and links to headings on the page', async ({ request }) => {
  const html = await (await request.get('/fi/tietoa-palvelusta')).text();

  const aside = /<aside[^>]*>[\s\S]*?<\/aside>/.exec(html)?.[0];
  expect(aside, 'aside in the server HTML').toBeTruthy();
  const fragments = [...aside!.matchAll(/href="[^"#]*#([^"]+)"/g)].map((match) =>
    decodeURIComponent(unescapeHtml(match[1])),
  );
  expect(fragments.length).toBeGreaterThan(0);
  const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((match) => unescapeHtml(match[1])));
  for (const fragment of fragments) {
    expect(ids, `heading id for #${fragment}`).toContain(fragment);
  }
});

const heroSrc = (html: string) => /<img[^>]*src="([^"]+)"[^>]*data-testid="home-hero"/.exec(html)?.[1];

test.describe('requests that are not pages', () => {
  for (const path of ['/fi/ei-olemassa', '/sv/finns-inte']) {
    test(`${path} is a 404 page inside main`, async ({ request }) => {
      const response = await request.get(path);
      const html = await response.text();

      expect(response.status()).toBe(404);
      expectSharedCache(response.headers());
      expect(html).toContain('data-testid="no-match"');
      expect(mainHeading(html), 'h1 inside main#jod-main').toBeTruthy();
    });
  }

  test('an unsupported language redirects to /fi', async ({ request }) => {
    const response = await request.get('/xx', { maxRedirects: 0 });

    expect(response.status()).toBe(302);
    expect(response.headers().location).toBe('/fi');
    expect(response.headers()['cache-control'] ?? '').not.toContain('s-maxage');
  });

  test('the root ends on /fi', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/fi$/);
  });
});

test('the hero image src is the same before and after hydration', async ({ page, request }) => {
  const serverSrc = heroSrc(await (await request.get('/fi')).text());
  expect(serverSrc).toBeTruthy();

  await page.goto('/fi');
  await expect(page.getByTestId('cookie-consent-modal').getByTestId('title')).toBeVisible();

  await expect(page.getByTestId('home-hero')).toHaveAttribute('src', serverSrc!);
});

test('concurrent requests in different languages do not leak into each other', async ({ request }) => {
  const pages = [
    { path: '/fi', lang: 'fi', slug: '/fi/tietoa-palvelusta' },
    { path: '/sv/information-om-tjansten', lang: 'sv', slug: '/sv/information-om-tjansten' },
    { path: '/en/about-service', lang: 'en', slug: '/en/about-service' },
  ];
  const requests = Array.from({ length: 30 }, (_, i) => pages[i % pages.length]);

  const responses = await Promise.all(
    requests.map(async ({ path, lang, slug }) => ({ lang, slug, html: await (await request.get(path)).text() })),
  );

  for (const { lang, slug, html } of responses) {
    expect(html).toContain(`<html lang="${lang}"`);
    expect(mainHeading(html), 'h1 inside main#jod-main').toBeTruthy();
    expect(html).toContain(`data-testid="footer-about-service-link-link" href="${slug}"`);
    expect(html).not.toContain(`href="/${lang === 'fi' ? 'sv' : 'fi'}/`);
  }
  expect(new Set(responses.filter((r) => r.lang === 'fi').map((r) => mainHeading(r.html))).size).toBe(1);
});

test('client navigation does not request route data from the server', async ({ page, open }) => {
  const dataRequests: string[] = [];
  page.on('request', (request) => {
    if (/\/__manifest|\.data(\?|$)/.test(request.url())) {
      dataRequests.push(request.url());
    }
  });

  await open();
  await page.getByTestId('footer-about-service-link-link').click();
  await expect(page).toHaveURL(/\/fi\/tietoa-palvelusta$/);
  await page.getByTestId('footer-privacy-and-cookies-link-link').click();
  await expect(page).toHaveURL(/\/fi\/tietosuojaseloste-ja-evasteet$/);
  await page.locator('header a[href="/fi"]').first().click();
  await expect(page).toHaveURL(/\/fi$/);

  expect(dataRequests).toEqual([]);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const [lang, heading] of Object.entries(homeHeadings)) {
    test(`${lang} home shows its heading`, async ({ page }) => {
      await page.goto(`/${lang}`);

      await expect(page.getByRole('main').getByRole('heading', { level: 1, name: heading })).toBeVisible();
    });
  }

  test('the aside is shown on desktop and hidden on mobile', async ({ page, isMobile }) => {
    test.skip(!process.env.CI, 'Needs the production build served by vite preview');

    await page.goto('/fi/tietoa-palvelusta');

    await expect(page.getByRole('complementary')).toBeVisible({ visible: !isMobile });
  });

  test('the home hero card overlaps the hero image', async ({ page }) => {
    test.skip(!process.env.CI, 'Needs the production build served by vite preview');

    await page.goto('/fi');

    const image = await page.getByTestId('home-hero').boundingBox();
    const card = await page.getByTestId('home-hero-root').boundingBox();

    expect(card!.y).toBeLessThan(image!.y + image!.height);
  });
});

for (const lang of Object.keys(homeHeadings)) {
  test(`${lang} home content stays in place when the page hydrates`, async ({ page }) => {
    // In development the styles are injected by scripts, so only the production build has them without JavaScript.
    test.skip(!process.env.CI, 'Needs the production build served by vite preview');

    const heading = page.getByRole('main').getByRole('heading', { level: 1 });
    const scripts = /\.js(\?.*)?$/;

    await page.route(scripts, (route) => route.abort());
    await page.goto(`/${lang}`);
    const serverRenderedTop = (await heading.boundingBox())?.y;

    await page.unroute(scripts);
    await page.goto(`/${lang}`);
    await expect(page.getByTestId('cookie-consent-modal').getByTestId('title')).toBeVisible();
    const hydratedTop = (await heading.boundingBox())?.y;

    expect(hydratedTop).toBeCloseTo(serverRenderedTop!, 0);
  });
}

test('remote translations replace the server-rendered text without a hydration error', async ({ page, open }) => {
  await page.route('**/i18n/landing-page/sv.json', (route) =>
    route.fulfill({ json: { home: { hero: { title: 'Ändrad rubrik' } } } }),
  );

  await open();
  await page.getByTestId('language-button-trigger').click();
  await page.getByRole('link', { name: 'På svenska' }).click();

  await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Ändrad rubrik' })).toBeVisible();
});
