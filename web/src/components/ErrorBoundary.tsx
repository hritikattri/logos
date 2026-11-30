import { Component } from 'react';
import type { ReactNode } from 'react';
import { Mark } from './Mark';
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }
  render() {
    return this.state.error ? (
      <div className="fatal">
        <Mark />
        <h1>Something interrupted the experiment.</h1>
        <p>{this.state.error}</p>
        <button className="button" onClick={() => location.reload()}>
          Reload Logos
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
