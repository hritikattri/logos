import { Component } from 'react';
import type { ReactNode } from 'react';
import { flushAll, hasUnsavedLessonWork } from '../lib/progress';
import { Mark } from './Mark';
export class ErrorBoundary extends Component<
  { children: ReactNode; local?: boolean },
  { error: string | null }
> {
  state = { error: null as string | null };
  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }
  private isModuleError() {
    return /failed to fetch dynamically imported module|importing a module script failed|error loading dynamically imported module/i.test(
      this.state.error ?? '',
    );
  }
  async componentDidCatch() {
    if (!this.isModuleError()) return;
    const current = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src;
    if (!current) return;
    try {
      const response = await fetch(location.href, {
        cache: 'no-store',
        headers: { Accept: 'text/html' },
      });
      if (!response.ok) return;
      const html = new DOMParser().parseFromString(await response.text(), 'text/html');
      const entry = html.querySelector('script[type="module"][src]')?.getAttribute('src');
      if (!entry || new URL(entry, location.href).href === current) return;
      await flushAll();
      if (hasUnsavedLessonWork()) return;
      location.reload();
    } catch {
      /* The recovery link remains available while offline. */
    }
  }
  render() {
    if (this.isModuleError())
      return (
        <div className={this.props.local ? 'lesson-error' : 'fatal'} role="alert">
          <h2>This tab couldn’t load the lesson module.</h2>
          <p>
            Open the current version in a new tab to continue from the saved checkpoint. Any unsaved
            work stays in this tab.
          </p>
          <a className="button" href={location.href} target="_blank" rel="noopener">
            Open current lesson
          </a>
        </div>
      );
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
