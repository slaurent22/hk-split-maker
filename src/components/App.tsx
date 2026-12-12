import type { ReactNode } from "react";
import AlertBanner from "./AlertBanner";
import GamePanel from "./GamePanel";
import Header from "./Header";

export default function App(): ReactNode {
  return (
    <div id="app">
      <AlertBanner />
      <Header />
      <GamePanel />
    </div>
  );
}
