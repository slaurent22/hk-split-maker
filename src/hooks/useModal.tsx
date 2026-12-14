import type { ReactNode } from "react";
import { useState } from "react";
import type { ModalState } from "../components/Modal";

export type ShowConfirmOptions = Omit<
  Extract<ModalState, { kind: "confirm" }>,
  "kind"
>;

interface ShowErrorOptions {
  message: string;
  size?: ModalState["size"];
  title: string;
}

interface ShowInfoOptions {
  message: string | ReactNode;
  size?: ModalState["size"];
  title: string;
}

export interface ModalAPI {
  closeModal: () => void;
  modal: ModalState | null;
  showConfirm: (options: ShowConfirmOptions) => void;
  showError: (options: ShowErrorOptions) => void;
  showInfo: (options: ShowInfoOptions) => void;
}

export function useModal(): ModalAPI {
  const [modal, setModal] = useState<ModalState | null>(null);

  const closeModal = (): void => setModal(null);

  const showError = (options: ShowErrorOptions): void =>
    setModal({
      kind: "alert",
      message: options.message,
      size: options.size,
      title: options.title,
      variant: "error",
    });

  const showInfo = (options: ShowInfoOptions): void =>
    setModal({
      kind: "alert",
      message: options.message,
      size: options.size,
      title: options.title,
      variant: "info",
    });

  const showConfirm = (options: ShowConfirmOptions): void =>
    setModal({ kind: "confirm", ...options });

  return { closeModal, modal, showConfirm, showError, showInfo };
}
