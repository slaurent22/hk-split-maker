import type { ReactNode } from "react";
import { useCurrentGame } from "../hooks";
import Configuration from "./Configuration.tsx";
import Footer from "./Footer";
import SplitMaker from "./SplitMaker";

export default function GamePanel(): ReactNode {
  const currentGame = useCurrentGame();

  return (
    <>
      <div className="flex min-h-0 flex-1 gap-8">
        <Configuration />
        <SplitMaker key={currentGame} />
      </div>
      <Footer />
    </>
  );
}
