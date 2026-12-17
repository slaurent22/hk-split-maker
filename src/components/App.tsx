import type { ReactNode } from "react";
import { useState } from "react";
import { useModal } from "../hooks/useModal";
import AlertBanner from "./AlertBanner/AlertBanner";
import AlertBannerProvider from "./AlertBanner/AlertBannerContext";
import GamePanel from "./GamePanel";
import type { ModalState } from "./Modal";
import Modal from "./Modal";

const NOTICE_KEY = "redesign-notice-dismissed";

const NOTICE: ModalState = {
  kind: "alert",
  message: (
    <>
      This is an in-progress redesign branch deployment, so functionality is
      impacted. For stable functionality, use the main site at{" "}
      <a href="https://hksplitmaker.com/">https://hksplitmaker.com/</a>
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
      <AlertBannerProvider>
        <AlertBanner />
        <div className="min-h-dvh px-8 py-6">
          <GamePanel modalAPI={modalAPI} />
        </div>
      </AlertBannerProvider>
    </div>
  );
}
