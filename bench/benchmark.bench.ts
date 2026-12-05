// `npm run bench` entry point (DECISIONS.md D16). Runs under Vitest only because that is the
// repo's TypeScript runner; see vitest.bench.config.ts. A hard error (unreadable clip, unknown
// pipeline) fails this test, so the command exits non-zero. Accuracy numbers never fail it.
import { it } from 'vitest';
import { main } from './run';

it('accuracy benchmark', () => {
  main();
}, 30 * 60_000);
