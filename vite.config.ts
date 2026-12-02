import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vitest/config';
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = import.meta.dirname;
const version = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')).version as string;

function commit(): string {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return 'dev';
  }
}

/**
 * Emits sw.js from src/sw/sw-template.js with the list of every file in the build, so the app
 * works offline right after the first visit (DECISIONS.md D9). The cache name includes a hash of
 * that list, so a new deploy installs a fresh cache and deletes the old one.
 */
function serviceWorker(): Plugin {
  return {
    name: 'tune-whistler-sw',
    apply: 'build',
    generateBundle(_options, bundle) {
      const files = new Set<string>(['./', 'index.html']);
      // The cache name hashes the contents of every file, so any change (even to a file in
      // public/ whose name does not change) produces a new sw.js and a fresh cache.
      const hash = createHash('sha256').update(version);
      for (const [name, item] of Object.entries(bundle)) {
        if (name.endsWith('.map') || name === 'sw.js') continue;
        files.add(name);
        hash.update(name).update(item.type === 'chunk' ? item.code : item.source);
      }
      const walk = (dir: string) => {
        for (const entry of readdirSync(resolve(root, 'public', dir), { withFileTypes: true })) {
          const rel = dir ? `${dir}/${entry.name}` : entry.name;
          if (entry.isDirectory()) walk(rel);
          else if (!/\.(txt|md)$/.test(entry.name)) {
            files.add(rel);
            hash.update(rel).update(readFileSync(resolve(root, 'public', rel)));
          }
        }
      };
      walk('');
      const list = [...files].sort();
      const template = readFileSync(resolve(root, 'src/sw/sw-template.js'), 'utf8');
      const source = template
        .replace('__CACHE_NAME__', `tune-whistler-${version}-${hash.digest('hex').slice(0, 12)}`)
        .replace('__PRECACHE__', JSON.stringify(list, null, 2));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  // Relative asset URLs: works on GitHub Pages (/<repo>/) and any other static host.
  base: './',
  plugins: [react(), serviceWorker()],
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __APP_COMMIT__: JSON.stringify(commit()),
  },
  build: {
    target: 'es2022',
    sourcemap: true,
    chunkSizeWarningLimit: 1500,
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
