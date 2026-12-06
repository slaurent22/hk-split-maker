import type { ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import AppWrapper from "./AppWrapper";

export default function AppRoot(): ReactNode {
  return (
    <BrowserRouter>
      <AppWrapper>
        <App />
      </AppWrapper>
    </BrowserRouter>
  );
}
