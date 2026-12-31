import { Component, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

type Props = { children?: ReactNode; path?: string; fallback?: ReactNode };

/** Leaves out a section that fails to draw, so the rest of the page still shows. */
export class SafeSection extends Component<Props, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error("Section could not be shown:", error); }
  componentDidUpdate(previous: Props) {
    if (this.state.failed && previous.path !== this.props.path) this.setState({ failed: false });
  }
  render() { return this.state.failed ? this.props.fallback ?? null : this.props.children; }
}

/** Shows a way forward instead of a blank screen when a whole page fails. */
export function PageGuard({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <SafeSection
      path={pathname}
      fallback={
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
          <h2 className="text-2xl font-bold">This page could not be loaded</h2>
          <div className="flex gap-4">
            <button type="button" className="underline" onClick={() => window.location.reload()}>Try again</button>
            <a className="underline" href="/">Go to the homepage</a>
          </div>
        </div>
      }
    >
      {children}
    </SafeSection>
  );
}
