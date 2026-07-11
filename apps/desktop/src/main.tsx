import "@fontsource-variable/plus-jakarta-sans/index.css";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AppErrorBoundary } from "./AppErrorBoundary";
import "./i18n";
import { initializeTheme } from "./theme/useTheme";

initializeTheme();

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Travel Map root element is missing.");
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>,
);
