import type { ReactNode } from "react";
import App from "./App";
import AppWrapper from "./AppWrapper";

export default function AppRoot(): ReactNode {
  return (
    <AppWrapper>
      <App />
    </AppWrapper>
  );
}
