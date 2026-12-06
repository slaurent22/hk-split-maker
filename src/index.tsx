import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import Loader from "./components/Loader";

const AppRoot = lazy(() => import("./components/AppRoot"));

const container = document.getElementById("root");
if (!container) {
  throw new Error("Root element not found");
}
createRoot(container).render(
  <StrictMode>
    <BrowserRouter>
      <Suspense fallback={<Loader />}>
        <AppRoot />
      </Suspense>
    </BrowserRouter>
  </StrictMode>,
);
