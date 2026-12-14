import type { ReactNode } from "react";
import { useCurrentGame } from "../hooks";
import type { ModalAPI } from "../hooks/useModal";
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
