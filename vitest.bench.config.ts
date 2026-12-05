// Config for `npm run bench` (DECISIONS.md D16): runs only the benchmark entry point, so the
// regular `npm test` (vite.config.ts) stays fast and never runs it.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['bench/**/*.bench.ts'],
    environment: 'node',
    // Print the report as it is, not buffered under a per-test header.
    disableConsoleIntercept: true,
    silent: false,
    testTimeout: 30 * 60_000,
  },
});
