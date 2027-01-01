import type { ReactNode } from "react";
import { useCallback, useState } from "react";
import type { ModalState } from "../components/Modal.tsx";

type ShowConfirmOptions = Omit<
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

  const closeModal = useCallback((): void => setModal(null), []);

  const showError = useCallback(
    (options: ShowErrorOptions): void =>
      setModal({
        kind: "alert",
        message: options.message,
        size: options.size,
        title: options.title,
        variant: "error",
      }),
    [],
  );

  const showInfo = useCallback(
    (options: ShowInfoOptions): void =>
      setModal({
        kind: "alert",
        message: options.message,
        size: options.size,
        title: options.title,
        variant: "info",
      }),
    [],
  );

  const showConfirm = useCallback(
    (options: ShowConfirmOptions): void =>
      setModal({ kind: "confirm", ...options }),
    [],
  );

  return { closeModal, modal, showConfirm, showError, showInfo };
}
