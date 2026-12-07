/* eslint-disable import/no-extraneous-dependencies */
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, runnerImport } from 'vite';

// What a site chooses when the app is built, from `.env.local` or the
// environment, by the names docs/configuration.md gives them. They are read
// in the app as process.env.REACT_APP_… and in index.html as %REACT_APP_…%.
const PREFIXES = ['REACT_APP_', 'PUBLIC_URL'];

const escapeHtml = (value) => {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
};

// A colour as index.html may carry it.
const HEX_COLOUR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

// The theme's dark page, as styles/index.js makes it: the theme's own
// background where its styles give one, or the app's (styles/neutrals.js).
// web-shell draws a profile's link card on it (roadmap row 172). Only those
// two modules are read, not the theme's pages and components.
const darkPage = async (src, theme) => {
  const load = async (file) => {
    const { module } = await runnerImport(file, { configFile: false, logLevel: 'error' });
    return module.default;
  };
  const neutrals = await load(path.join(src, 'styles', 'neutrals.js'));
  try {
    const styles = await load(path.join(src, 'assets', theme, 'styles', 'index.js'));
    const own = styles.global({ colors: { red: {} }, prefersDarkMode: true }).palette;
    const page = own && own.background && own.background.default;
    if (HEX_COLOUR.test(String(page || ''))) {
      return page;
    }
  } catch {
    // A theme whose styles cannot be read alone keeps the app's.
  }
  return neutrals.dark.default;
};

// In index.html, a setting nobody gave is empty, not its own name. The
// theme's dark page is written for web-shell, as anahita-dark-page.
const settingsInHtml = (env, src) => {
  let page;
  return {
    name: 'settings-in-html',
    transformIndexHtml: {
      order: 'pre',
      handler: async (html) => {
        page = page || await darkPage(src, env.REACT_APP_ASSETS || 'default');
        const themed = html.replace(/(<meta name="anahita-dark-page" content=")[^"]*(")/, `$1${page}$2`);
        return themed.replace(/%(REACT_APP_[A-Z0-9_]+|PUBLIC_URL)%/g, (match, name) => {
          return escapeHtml(env[name] || '');
        });
      },
    },
  };
};

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), PREFIXES);
  const src = path.resolve(process.cwd(), 'src');

  return {
    plugins: [react(), settingsInHtml(env, src)],
    // The legal pages, read as files by src/statics/legal.
    assetsInclude: ['**/*.md'],
    envPrefix: PREFIXES,
    // Where a build is served from, when that is not the site's root.
    base: command === 'build' && env.PUBLIC_URL ? `${env.PUBLIC_URL.replace(/\/$/, '')}/` : '/',
    define: {
      'process.env': JSON.stringify(env),
    },
    resolve: {
      alias: {
        // The theme a site chose (docs/customising.md), and the store with
        // its logging only in development.
        'site-assets': path.join(src, 'assets', env.REACT_APP_ASSETS || 'default'),
        'site-store': path.join(src, 'store', mode === 'development' ? 'dev' : 'prod'),
      },
    },
    build: {
      // web-shell gives /static/ its long cache: its files are named by
      // what is in them.
      outDir: 'build',
      assetsDir: 'static',
      sourcemap: process.env.GENERATE_SOURCEMAP !== 'false',
      target: ['chrome117', 'edge121', 'firefox121', 'safari17'],
    },
    server: {
      port: 3000,
      strictPort: true,
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['src/setupTests.js'],
      include: ['src/**/*.test.{js,jsx}'],
      css: false,
    },
  };
});
