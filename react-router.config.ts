import type { Config } from '@react-router/dev/config';

export default {
  appDirectory: 'src',
  buildDirectory: 'dist',
  ssr: true,
  // Written to `dist/client` at build time, so that it is served as a static root file.
  prerender: ['/sitemap.xml'],
  // The server receives only page requests, so client navigation must not fetch `/__manifest`.
  routeDiscovery: { mode: 'initial' },
} satisfies Config;
