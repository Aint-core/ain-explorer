import { fileURLToPath, URL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import Layouts from 'vite-plugin-vue-layouts';
import DefineOptions from 'unplugin-vue-define-options/vite';
import AutoImport from 'unplugin-auto-import/vite';
import Pages from 'vite-plugin-pages';

import VueI18nPlugin from '@intlify/unplugin-vue-i18n/vite';

// Resolve proxy target: prefer env, else fallback to chains/mainnet/aincore.json api[0]
function resolveProxyTarget() {
  const envTarget = process.env.VITE_API_PROXY_TARGET;
  if (envTarget) return envTarget;
  try {
    const p = path.resolve(process.cwd(), 'chains/mainnet/aincore.json');
    const raw = fs.readFileSync(p, 'utf-8');
    const json = JSON.parse(raw);
    const api = Array.isArray(json.api) ? json.api[0] : json.api;
    if (typeof api === 'string' && api.startsWith('http')) return api;
  } catch {}
  return undefined;
}

const proxyTarget = (() => {
  const envTarget = process.env.VITE_API_PROXY_TARGET;
  if (envTarget) return envTarget;
  try {
    const p = path.resolve(process.cwd(), 'chains/mainnet/aincore.json');
    const raw = fs.readFileSync(p, 'utf-8');
    const json = JSON.parse(raw);
    const api = Array.isArray(json.api) ? json.api[0] : json.api;
    if (typeof api === 'string' && api.startsWith('http')) return api;
  } catch {}
  return undefined;
})();

export default defineConfig({
  base: process.env.VITE_BASE ?? '/explorer/',
  define: {
    'process.env': {},
  },
  server: {
    proxy: proxyTarget
      ? {
          '/cosmos': {
            target: proxyTarget,
            changeOrigin: true,
            secure: false,
          },
        }
      : undefined,
  },
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => ['ping-connect-wallet', 'ping-token-convert', 'ping-tx-dialog'].includes(tag),
        },
      },
    }),
    vueJsx(),
    Pages({
      dirs: ['./src/modules', './src/pages'],
      exclude: ['**/*.ts'], // only load .vue as modules
    }),
    Layouts({
      layoutsDirs: './src/layouts/',
    }),
    AutoImport({
      imports: ['vue', 'vue-router', '@vueuse/core', '@vueuse/math', 'vue-i18n', 'pinia'],
      vueTemplate: true,
    }),
    VueI18nPlugin({
      runtimeOnly: true,
      compositionOnly: true,
      include: [fileURLToPath(new URL('./src/plugins/i18n/locales/**', import.meta.url))],
    }),
    DefineOptions(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    entries: ['./src/**/*.vue'],
  },
});
