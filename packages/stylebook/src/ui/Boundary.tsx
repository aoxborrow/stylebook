import { Component, type ReactNode } from 'react';
import { cx } from './cx.ts';

export const ERROR = cx(
  'sc:max-w-sm sc:rounded-sm sc:border sc:border-solid sc:border-red-500 sc:px-2 sc:py-1 sc:font-mono sc:text-xs sc:text-red-600'
);

// one story or pattern that throws shows its error in place, and the rest of the page still
// renders
export class Boundary extends Component<
  { name: string; children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className={ERROR}>
        {this.props.name}: {this.state.error.message}
      </div>
    );
  }
}
