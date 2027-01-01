import type { ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";
import AppWrapper from "./AppWrapper.tsx";

export default function AppRoot(): ReactNode {
  return (
    <BrowserRouter>
      <AppWrapper>
        <App />
      </AppWrapper>
    </BrowserRouter>
  );
}
