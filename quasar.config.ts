import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { defineConfig } from '#q-app';

const projectRoot = dirname(fileURLToPath(import.meta.url));

export default defineConfig((ctx) => ({
  css: ['app.scss'],
  extras: ['material-icons'],
  build: {
    alias: {
      src: resolve(projectRoot, 'src'),
      app: projectRoot,
      components: resolve(projectRoot, 'src/components'),
      layouts: resolve(projectRoot, 'src/layouts'),
      pages: resolve(projectRoot, 'src/pages'),
      stores: resolve(projectRoot, 'src/stores'),
      types: resolve(projectRoot, 'src/types'),
      data: resolve(projectRoot, 'src/data'),
      utils: resolve(projectRoot, 'src/utils'),
      domain: resolve(projectRoot, 'src/domain'),
    },
    typescript: { strict: true, vueShim: true },
    // The nested route table in src/router/routes.ts owns routing.
    vueRouterMode: 'history',
    extendViteConf(config) {
      if (ctx.dev && ctx.mode.spa) {
        // The SPA uses five ESM dependencies. Prebundle them immediately instead of
        // delaying the initial page while Vite scans and crawls the application graph.
        config.optimizeDeps = {
          ...config.optimizeDeps,
          noDiscovery: true,
          holdUntilCrawlEnd: false,
          include: ['@quasar/app-vite', 'vue', 'vue-router', 'pinia', 'quasar'],
        };
      }
    },
    vitePlugins: ctx.prod
      ? [
          [
            'vite-plugin-checker',
            {
              vueTsc: true,
              eslint: {
                lintCommand: 'eslint -c ./eslint.config.js src',
                useFlatConfig: true,
              },
            },
            { server: false },
          ],
        ]
      : [],
  },
  devServer: {
    open: true,
    watch: {
      // Local browser profiles, generated previews and build output are not game sources.
      ignored: ['**/.tmp', '**/.tmp/**', '**/dist', '**/dist/**'],
    },
  },
  framework: {
    plugins: ['Notify'],
    config: {
      dark: true,
    },
  },
}));
