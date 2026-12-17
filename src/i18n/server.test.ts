import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('createRequestI18n', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv('TRANSLATIONS_URL', 'https://cdn.example.fi/hash');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('uses the Tolgee text in the request only', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        Response.json(
          url === 'https://cdn.example.fi/hash/landing-page/fi.json'
            ? { home: { hero: { title: 'Tolgee title' } } }
            : {},
        ),
      ),
    );
    const { default: i18n } = await import('./config');
    const { createRequestI18n } = await import('./server');
    const bundled = i18n.t('home.hero.title', { lng: 'fi' });
    const bundledOther = i18n.t('home.hero.content', { lng: 'fi' });

    const request = await createRequestI18n('fi');

    expect(request.t('home.hero.title')).toBe('Tolgee title');
    expect(request.t('home.hero.content')).toBe(bundledOther);
    expect(i18n.t('home.hero.title', { lng: 'fi' })).toBe(bundled);
    expect(bundled).not.toBe('Tolgee title');
  });

  it('uses the bundled text when Tolgee cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('timeout')));
    const { default: i18n } = await import('./config');
    const { createRequestI18n } = await import('./server');

    const request = await createRequestI18n('fi');

    expect(request.t('home.hero.title')).toBe(i18n.t('home.hero.title', { lng: 'fi' }));
  });

  it('keeps the last Tolgee text when a refresh fails and does not retry within the TTL', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(async (url: string) =>
        Response.json(
          url === 'https://cdn.example.fi/hash/landing-page/fi.json'
            ? { home: { hero: { title: 'Tolgee title' } } }
            : {},
        ),
      )
      .mockRejectedValue(new Error('timeout'));
    vi.stubGlobal('fetch', fetchMock);
    const { createRequestI18n } = await import('./server');
    await createRequestI18n('fi');
    vi.setSystemTime(Date.now() + 61_000);

    const afterFailedRefresh = await createRequestI18n('fi');
    const callsAfterFailedRefresh = fetchMock.mock.calls.length;
    const withinTtl = await createRequestI18n('fi');

    expect(afterFailedRefresh.t('home.hero.title')).toBe('Tolgee title');
    expect(withinTtl.t('home.hero.title')).toBe('Tolgee title');
    expect(fetchMock).toHaveBeenCalledTimes(callsAfterFailedRefresh);
  });
});
