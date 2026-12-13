import type { ReactNode } from "react";
import type { ModalAPI } from "../hooks";
import { useCurrentGame } from "../hooks";
import Footer from "./Footer";
import SplitMaker from "./SplitMaker";

interface Props {
  modalAPI: ModalAPI;
}

export default function GamePanel({ modalAPI }: Props): ReactNode {
  const currentGame = useCurrentGame();

  return (
    <>
      <SplitMaker key={currentGame} modalAPI={modalAPI} />
      <Footer />
    </>
  );
}
