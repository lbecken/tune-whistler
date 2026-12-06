// The analysis worker (DECISIONS.md D20): runs src/core/analysisJob.ts off the main thread.
// Loaded with `new Worker(new URL('./analysis.worker.ts', import.meta.url), { type: 'module' })`,
// which Vite builds into its own self-contained file next to the app's (precached by sw.js).
import { type AnalysisRequest, type AnalysisResponse, handleAnalysisRequest } from '../core/analysisJob';

interface WorkerScope {
  onmessage: ((e: MessageEvent<AnalysisRequest>) => void) | null;
  postMessage(message: AnalysisResponse, transfer: Transferable[]): void;
}

const scope = self as unknown as WorkerScope;
scope.onmessage = (e) => handleAnalysisRequest(e.data, (m, t) => scope.postMessage(m, t), () => performance.now());
scope.postMessage({ type: 'ready' }, []);
