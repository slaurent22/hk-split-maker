import type { ReactNode } from "react";
import { useState } from "react";
import { useModal } from "../hooks/useModal";
import { SessionStorageKey, sessionStorageUtil } from "../lib/session-storage";
import AlertBanner from "./AlertBanner/AlertBanner";
import AlertBannerProvider from "./AlertBanner/AlertBannerContext";
import ExternalLink from "./ExternalLink";
import type { ModalState } from "./Modal";
import Modal from "./Modal";
import SplitMaker from "./SplitMaker";

const NOTICE: ModalState = {
  kind: "alert",
  message: (
    <>
      This is an in-progress redesign branch deployment, so functionality is
      impacted. For stable functionality, use the main site at{" "}
      <ExternalLink href="https://hksplitmaker.com/" sameTab={true}>
        https://hksplitmaker.com/
      </ExternalLink>
    </>
  ),
  title: "Redesign preview",
  variant: "info",
};

export default function App(): ReactNode {
  const modalAPI = useModal();
  const [noticeDismissed, setNoticeDismissed] = useState(
    () =>
      sessionStorageUtil.getItem(SessionStorageKey.RedesignNoticeDismissed) ===
      "true",
  );

  const closeModal = (): void => {
    if (noticeDismissed) {
      modalAPI.closeModal();
    } else {
      sessionStorageUtil.setItem(
        SessionStorageKey.RedesignNoticeDismissed,
        "true",
      );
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
      </AlertBannerProvider>
      <div className="desktop:px-8 desktop:py-6 min-h-dvh p-4">
        <SplitMaker modalAPI={modalAPI} />
      </div>
    </div>
  );
}
