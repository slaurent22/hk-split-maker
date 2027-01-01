import type { ReactNode } from "react";
import { useModal } from "../hooks/useModal.tsx";
import AlertBanner from "./AlertBanner/AlertBanner.tsx";
import AlertBannerProvider from "./AlertBanner/AlertBannerContext.tsx";
import Modal from "./Modal.tsx";
import SplitMaker from "./SplitMaker/index.ts";

export default function App(): ReactNode {
  const modalAPI = useModal();

  return (
    <div id="app">
      <Modal
        modal={modalAPI.modal}
        onClose={(): void => modalAPI.closeModal()}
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
