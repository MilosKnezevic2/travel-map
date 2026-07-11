import { Component, type ErrorInfo, type ReactNode } from "react";

type MapModuleErrorBoundaryProps = {
  children: ReactNode;
  fallback: ReactNode;
};

type MapModuleErrorBoundaryState = {
  failed: boolean;
};

export class MapModuleErrorBoundary extends Component<
  MapModuleErrorBoundaryProps,
  MapModuleErrorBoundaryState
> {
  state: MapModuleErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): MapModuleErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // The renderer shows a safe recovery action; production diagnostics are added later.
  }

  render() {
    if (this.state.failed) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}
