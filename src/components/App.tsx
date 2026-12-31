import type { ReactNode } from "react";
import { useModal } from "../hooks/useModal";
import AlertBanner from "./AlertBanner/AlertBanner";
import AlertBannerProvider from "./AlertBanner/AlertBannerContext";
import Modal from "./Modal";
import SplitMaker from "./SplitMaker";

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
