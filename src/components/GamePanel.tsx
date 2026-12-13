import type { ReactNode } from "react";
import type { ModalAPI } from "../hooks";
import { useCurrentGame } from "../hooks";
import Configuration from "./Configuration.tsx";
import Footer from "./Footer";
import SplitMaker from "./SplitMaker";

interface Props {
  modalAPI: ModalAPI;
}

export default function GamePanel({ modalAPI }: Props): ReactNode {
  const currentGame = useCurrentGame();

  return (
    <>
      <div className="flex min-h-0 flex-1 gap-8">
        <Configuration />
        <SplitMaker key={currentGame} modalAPI={modalAPI} />
      </div>
      <Footer />
    </>
  );
}
