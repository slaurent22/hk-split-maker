import type { ReactNode } from "react";
import { useModal } from "../hooks";
import AlertBanner from "./AlertBanner";
import GamePanel from "./GamePanel";
import Header from "./Header";
import Modal from "./Modal";

export default function App(): ReactNode {
  const modalAPI = useModal();
  return (
    <div id="app">
      <Modal modal={modalAPI.modal} onClose={modalAPI.closeModal} />
      <AlertBanner />
      <div className="flex min-h-dvh flex-col px-8">
        <Header modalAPI={modalAPI} />
        <GamePanel modalAPI={modalAPI} />
      </div>
    </div>
  );
}
