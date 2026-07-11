import { Component, type ErrorInfo, type ReactNode } from "react";
import { i18n } from "@/i18n";

type AppErrorBoundaryProps = {
  children: ReactNode;
};

type AppErrorBoundaryState = {
  hasError: boolean;
};

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  public state: AppErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(_error: Error, _errorInfo: ErrorInfo) {
    // A privacy-safe diagnostics adapter will be connected before public release.
  }

  public render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="section-empty">
        <p className="eyebrow">{i18n.t("app.name")}</p>
        <h1>{i18n.t("errors.boundaryTitle")}</h1>
        <p>{i18n.t("errors.boundaryBody")}</p>
        <button
          type="button"
          className="button button--primary"
          onClick={() => window.location.reload()}
        >
          {i18n.t("errors.reload")}
        </button>
      </main>
    );
  }
}
