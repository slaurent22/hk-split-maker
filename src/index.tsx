import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { ErrorBoundary } from "react-error-boundary";
import "./index.css";
import ErrorFallback from "./components/ErrorFallback.tsx";
import Loader from "./components/Loader.tsx";

const AppRoot = lazy(() => import("./components/AppRoot.tsx"));

const container = document.getElementById("root");
if (!container) {
  throw new Error("Root element not found");
}
createRoot(container).render(
  <StrictMode>
    <ErrorBoundary fallback={<ErrorFallback />}>
      <Suspense fallback={<Loader />}>
        <AppRoot />
      </Suspense>
    </ErrorBoundary>
  </StrictMode>,
);
