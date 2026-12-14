import type { ReactNode } from "react";
import { useState } from "react";
import { useModal } from "../hooks/useModal";
import AlertBanner from "./AlertBanner";
import GamePanel from "./GamePanel";
import Header from "./Header";
import type { ModalState } from "./Modal";
import Modal from "./Modal";

const NOTICE_KEY = "redesign-notice-dismissed";

const NOTICE: ModalState = {
  kind: "alert",
  message: (
    <>
      This is an in-progress redesign branch deployment, so functionality is
      impacted. For stable functionality, use the main site at{" "}
      <a className="underline" href="https://hksplitmaker.com/">
        https://hksplitmaker.com/
      </a>
    </>
  ),
  title: "Redesign preview",
  variant: "info",
};

export default function App(): ReactNode {
  const modalAPI = useModal();
  const [noticeDismissed, setNoticeDismissed] = useState(
    () => sessionStorage.getItem(NOTICE_KEY) === "true",
  );

  const closeModal = (): void => {
    if (noticeDismissed) {
      modalAPI.closeModal();
    } else {
      sessionStorage.setItem(NOTICE_KEY, "true");
      setNoticeDismissed(true);
    }
  };

  return (
    <div id="app">
      <Modal
        modal={noticeDismissed ? modalAPI.modal : NOTICE}
        onClose={closeModal}
      />
      <AlertBanner />
      <div className="flex min-h-dvh flex-col px-8">
        <Header modalAPI={modalAPI} />
        <GamePanel modalAPI={modalAPI} />
      </div>
    </div>
  );
}
