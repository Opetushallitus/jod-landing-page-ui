import type { Config } from '@react-router/dev/config';

export default {
  appDirectory: 'src',
  buildDirectory: 'dist',
  ssr: true,
  // The server receives only page requests, so client navigation must not fetch `/__manifest`.
  routeDiscovery: { mode: 'initial' },
} satisfies Config;
