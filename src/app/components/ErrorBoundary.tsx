import { Component, type ReactNode } from 'react';

/**
 * Last-resort error screen. A failed code-chunk load (an old page asking for a file that a newer
 * deploy replaced) is fixed by reloading, which we do once automatically.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  override state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  override componentDidCatch(error: Error): void {
    const chunk = /dynamically imported module|Importing a module script failed|Failed to fetch|Load failed/i.test(error.message);
    if (chunk && !sessionStorage.getItem('tw.reloaded')) {
      sessionStorage.setItem('tw.reloaded', '1');
      location.reload();
    }
  }

  override render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="page" style={{ justifyContent: 'center', textAlign: 'center' }}>
        <h1>Something went wrong</h1>
        <p className="muted small">{this.state.error.message}</p>
        <p>
          <button className="btn primary" onClick={() => (sessionStorage.removeItem('tw.reloaded'), location.reload())}>
            Reload
          </button>
        </p>
        <p className="muted small">Your saved tunes are safe.</p>
      </main>
    );
  }
}
