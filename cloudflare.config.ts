import { bindings, defineConfig, defineWorker, triggers } from 'cf/config';

export default defineConfig({
  worker: defineWorker({
    name: 'mindwell',
    entrypoint: './worker/index.ts',
    compatibilityDate: '2026-12-22',
    compatibilityFlags: ['nodejs_compat'],
    assets: {
      htmlHandling: 'none',
      notFoundHandling: 'none',
      runWorkerFirst: ['/*', '!/_next/static/*', '!/*/_next/static/*'],
    },
    triggers: [triggers.scheduled({ schedule: '* * * * *' })],
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ id: '1a29c445-bf38-40f0-ad6a-014be5ab8576', name: 'mindwell' }),
      REQUESTS: bindings.rateLimit({ namespace: '4101', simple: { limit: 300, period: 60 } }),
      NEW_GROUPS: bindings.rateLimit({ namespace: '4102', simple: { limit: 5, period: 60 } }),
    },
  }),
});
