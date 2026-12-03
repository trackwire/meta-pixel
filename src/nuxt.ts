import { defineNuxtModule } from '@nuxt/kit';
import type {} from '@trackwire/nuxt';

export default defineNuxtModule({
  meta: {
    name: '@trackwire/meta-pixel',
  },
  moduleDependencies: {
    '@trackwire/nuxt': {},
  },
  setup(_, nuxt) {
    nuxt.hook('tracking:drivers', (manifest) => {
      manifest.trackingDriver('meta-pixel', { from: '@trackwire/meta-pixel', name: 'MetaPixelDriver' });
    });
  },
});
