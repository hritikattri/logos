import { Component } from 'react';
import type { ReactNode } from 'react';
import { Mark } from './Mark';
export class ErrorBoundary extends Component<
  { children: ReactNode; local?: boolean },
  { error: string | null }
> {
  state = { error: null as string | null };
  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }
  render() {
    return this.state.error ? (
      <div className={this.props.local ? 'lesson-error' : 'fatal'} role="alert">
        <Mark />
        <h2>Something interrupted the experiment.</h2>
        <p>{this.state.error}</p>
        <button
          className="button"
          onClick={() => (this.props.local ? this.setState({ error: null }) : location.reload())}
        >
          {this.props.local ? 'Try the lesson again' : 'Reload Logos'}
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
